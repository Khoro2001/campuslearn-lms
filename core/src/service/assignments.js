import { bad, conflict, forbidden, notFound } from '../errors.js';
import * as v from '../validate.js';

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const ALLOWED = /\.(pdf|docx?|xlsx?|pptx?|txt|md|csv|zip|py|sql|java|js|ts|html|css|ipynb|png|jpe?g)$/i;

/** Late penalty: a percentage per started day late, capped at 100. */
export function latePenalty(assignment, submittedAt) {
  if (!assignment.dueAt || submittedAt <= assignment.dueAt) return 0;
  const days = Math.ceil((new Date(submittedAt) - new Date(assignment.dueAt)) / 86400000);
  return Math.min(100, days * (assignment.latePenaltyPerDay || 0));
}

export const assignments = {
  async listAssignments(actor, { courseId }) {
    const { course, manages } = await this.courseAccess(actor, courseId, 'view');
    const list = (await this.store.all('assignments', { courseId: course.id })).filter((a) => manages || a.published).sort((a, b) => (a.dueAt || '').localeCompare(b.dueAt || ''));
    const subs = await this.store.all('submissions', { courseId: course.id });
    const students = manages ? await this.store.count('enrolments', { courseId: course.id, status: 'active' }) : 0;
    return list.map((a) => {
      const mine = subs.filter((s) => s.assignmentId === a.id);
      if (manages) {
        return { ...a, submitted: mine.length, toMark: mine.filter((s) => s.status === 'submitted').length, students };
      }
      const s = mine.find((x) => x.userId === actor.id);
      return { ...a, submission: s ? { id: s.id, submittedAt: s.submittedAt, status: s.status, score: s.status === 'graded' ? s.score : null, late: s.late } : null };
    });
  },

  async getAssignment(actor, { id }) {
    const a = await this.store.get('assignments', id);
    if (!a) throw notFound('Assignment not found.');
    const { manages } = await this.courseAccess(actor, a.courseId, 'view');
    if (!manages && !a.published) throw notFound('Assignment not found.');
    const submission = manages ? null : await this.store.one('submissions', { assignmentId: a.id, userId: actor.id });
    return { ...a, manages, submission, closed: !manages && a.dueAt && this.now() > a.dueAt && !a.allowLate };
  },

  async saveAssignment(actor, { courseId, id, ...body }) {
    const { course } = await this.courseAccess(actor, courseId, 'manage');
    const f = {
      title: v.text(body.title, 'Title', { max: 160 }),
      instructions: v.text(body.instructions, 'Instructions', { max: 20000 }),
      moduleId: v.int(body.moduleId, 'Module', { optional: true }),
      dueAt: v.date(body.dueAt, 'Due date'),
      points: v.int(body.points ?? 100, 'Points', { min: 1, max: 1000 }),
      weight: v.num(body.weight ?? 10, 'Weight', { min: 0, max: 100 }),
      submissionType: v.oneOf(body.submissionType || 'both', 'Submission type', ['text', 'file', 'both']),
      allowLate: body.allowLate === undefined ? true : v.bool(body.allowLate),
      latePenaltyPerDay: v.num(body.latePenaltyPerDay ?? 10, 'Late penalty', { min: 0, max: 100 }),
      published: body.published === undefined ? true : v.bool(body.published)
    };
    if (f.moduleId) {
      const m = await this.store.get('modules', f.moduleId);
      if (!m || m.courseId !== course.id) throw bad('Choose a module in this course.');
    }
    if (id) {
      const a = await this.store.get('assignments', id);
      if (!a || a.courseId !== course.id) throw notFound('Assignment not found.');
      return this.store.update('assignments', a.id, f);
    }
    const a = await this.store.insert('assignments', { ...f, courseId: course.id, createdAt: this.now() });
    await this.audit(actor, 'create-assignment', 'assignment', a.id, a.title);
    return a;
  },

  async deleteAssignment(actor, { id }) {
    const a = await this.store.get('assignments', id);
    if (!a) throw notFound('Assignment not found.');
    await this.courseAccess(actor, a.courseId, 'manage');
    if (await this.store.count('submissions', { assignmentId: a.id })) throw conflict('Students have already submitted. Unpublish it instead of deleting it.');
    await this.store.remove('assignments', { id: a.id });
    return { ok: true };
  },

  /** A student hands in (or replaces) their work. Marked work cannot be replaced. */
  async submit(actor, { assignmentId, text, files = [] }) {
    this.requireRole(actor, 'student');
    const a = await this.store.get('assignments', assignmentId);
    if (!a || !a.published) throw notFound('Assignment not found.');
    await this.courseAccess(actor, a.courseId, 'view');
    const now = this.now();
    const late = !!a.dueAt && now > a.dueAt;
    if (late && !a.allowLate) throw forbidden('The due date has passed and late submissions are not accepted.');
    const body = v.text(text, 'Your answer', { max: 50000, optional: true });
    if (!Array.isArray(files)) throw bad('Files must be a list.');
    if (files.length > 5) throw bad('Attach at most 5 files.');
    const clean = files.map((f) => {
      const name = v.text(f.name, 'File name', { max: 160 });
      if (!ALLOWED.test(name)) throw bad(`${name}: this file type is not accepted.`);
      const data = String(f.data || '');
      const size = Math.floor((data.length * 3) / 4);
      if (size > MAX_FILE_BYTES) throw bad(`${name} is larger than 2 MB.`);
      return { name, size, type: String(f.type || 'application/octet-stream').slice(0, 100), data };
    });
    if (a.submissionType === 'text' && !body) throw bad('Write your answer before submitting.');
    if (a.submissionType === 'file' && !clean.length) throw bad('Attach your file before submitting.');
    if (a.submissionType === 'both' && !body && !clean.length) throw bad('Write an answer or attach a file.');
    return this.store.transaction(async (s) => {
      const existing = await s.one('submissions', { assignmentId: a.id, userId: actor.id });
      if (existing && existing.status !== 'submitted') throw conflict('This work has already been marked and cannot be replaced.');
      const row = { text: body, files: clean, submittedAt: now, late, status: 'submitted', score: null, feedback: null, gradedAt: null, gradedBy: null };
      if (existing) return s.update('submissions', existing.id, { ...row, attempt: (existing.attempt || 1) + 1 });
      return s.insert('submissions', { ...row, assignmentId: a.id, courseId: a.courseId, userId: actor.id, attempt: 1 });
    });
  },

  /** Every enrolled student and their submission, for marking. */
  async submissionsFor(actor, { assignmentId }) {
    const a = await this.store.get('assignments', assignmentId);
    if (!a) throw notFound('Assignment not found.');
    await this.courseAccess(actor, a.courseId, 'manage');
    const enrolled = await this.store.all('enrolments', { courseId: a.courseId, status: 'active' });
    const users = await this.usersById(enrolled.map((e) => e.userId));
    const subs = await this.store.all('submissions', { assignmentId: a.id });
    return {
      assignment: a,
      rows: enrolled.map((e) => {
        const s = subs.find((x) => x.userId === e.userId);
        return { student: users.get(e.userId), submission: s ? { ...s, files: (s.files || []).map(({ data, ...f }) => f) } : null };
      }).sort((x, y) => x.student.lastName.localeCompare(y.student.lastName))
    };
  },

  async getSubmission(actor, { id }) {
    const s = await this.store.get('submissions', id);
    if (!s) throw notFound('Submission not found.');
    const a = await this.store.get('assignments', s.assignmentId);
    if (s.userId !== actor?.id) await this.courseAccess(actor, a.courseId, 'manage');
    const student = (await this.usersById([s.userId])).get(s.userId);
    return { ...s, assignment: a, student, penalty: latePenalty(a, s.submittedAt) };
  },

  /** The lecturer marks a submission. A late penalty is applied to the raw mark. */
  async grade(actor, { submissionId, score, feedback }) {
    const s = await this.store.get('submissions', submissionId);
    if (!s) throw notFound('Submission not found.');
    const a = await this.store.get('assignments', s.assignmentId);
    await this.courseAccess(actor, a.courseId, 'manage');
    const raw = v.num(score, 'Mark', { min: 0, max: a.points });
    const penalty = latePenalty(a, s.submittedAt);
    const final = Math.round(raw * (1 - penalty / 100) * 10) / 10;
    const saved = await this.store.update('submissions', s.id, {
      score: final, rawScore: raw, feedback: v.text(feedback, 'Feedback', { max: 10000, optional: true }),
      status: 'graded', gradedAt: this.now(), gradedBy: actor.id
    });
    await this.audit(actor, 'grade', 'submission', s.id, `${final}/${a.points}`);
    return saved;
  }
};

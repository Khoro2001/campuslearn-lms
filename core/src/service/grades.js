import { notFound } from '../errors.js';
import { toCsv } from '../csv.js';

export const band = (pct) => (pct === null ? null : pct >= 75 ? 'Distinction' : pct >= 50 ? 'Pass' : 'Fail');

export const grades = {
  /** Everything that counts towards the course mark, in date order. */
  async gradeItems(courseId) {
    const as = (await this.store.all('assignments', { courseId })).filter((a) => a.published && a.weight > 0);
    const qs = (await this.store.all('quizzes', { courseId })).filter((q) => q.published && q.weight > 0);
    return [
      ...as.map((a) => ({ key: `a${a.id}`, kind: 'assignment', id: a.id, title: a.title, weight: a.weight, points: a.points, due: a.dueAt })),
      ...qs.map((q) => ({ key: `q${q.id}`, kind: q.kind, id: q.id, title: q.title, weight: q.weight, points: null, due: q.closesAt }))
    ].sort((x, y) => (x.due || '').localeCompare(y.due || ''));
  },

  /** One student's marks in a course: per item and the weighted course mark so far. */
  async gradeFor(courseId, userId, cache = {}) {
    const items = cache.items || (await this.gradeItems(courseId));
    const subs = cache.subs || (await this.store.all('submissions', { courseId }));
    const attempts = cache.attempts || (await this.store.all('attempts', { courseId }));
    const now = this.now();
    let earned = 0, weights = 0;
    const rows = items.map((it) => {
      let pct = null, status = 'not due';
      if (it.kind === 'assignment') {
        const s = subs.find((x) => x.assignmentId === it.id && x.userId === userId);
        if (s?.status === 'graded') { pct = (s.score / it.points) * 100; status = 'marked'; }
        else if (s) status = 'awaiting marking';
        else if (it.due && it.due < now) { pct = 0; status = 'missing'; }
      } else {
        const mine = attempts.filter((a) => a.quizId === it.id && a.userId === userId && a.submittedAt);
        const marked = mine.filter((a) => !a.needsMarking);
        if (marked.length) { pct = Math.max(...marked.map((a) => (a.score / (a.maxScore || 1)) * 100)); status = 'marked'; }
        else if (mine.length) status = 'awaiting marking';
        else if (it.due && it.due < now) { pct = 0; status = 'missing'; }
      }
      if (pct !== null) { earned += pct * it.weight; weights += it.weight; }
      return { ...it, pct: pct === null ? null : Math.round(pct * 10) / 10, status };
    });
    const current = weights ? Math.round((earned / weights) * 10) / 10 : null;
    return { items: rows, current, band: band(current), weightCounted: weights, weightTotal: items.reduce((t, i) => t + i.weight, 0) };
  },

  async myGrades(actor, { courseId }) {
    const { course, manages } = await this.courseAccess(actor, courseId, 'view');
    if (manages) return this.gradebook(actor, { courseId });
    return { course: { id: course.id, code: course.code, title: course.title }, ...(await this.gradeFor(course.id, actor.id)) };
  },

  /** The lecturer's gradebook: every student against every graded item. */
  async gradebook(actor, { courseId }) {
    const { course } = await this.courseAccess(actor, courseId, 'manage');
    const cache = {
      items: await this.gradeItems(course.id),
      subs: await this.store.all('submissions', { courseId: course.id }),
      attempts: await this.store.all('attempts', { courseId: course.id })
    };
    const enrolled = await this.store.all('enrolments', { courseId: course.id, status: 'active' });
    const users = await this.usersById(enrolled.map((e) => e.userId));
    const rows = [];
    for (const e of enrolled) {
      const g = await this.gradeFor(course.id, e.userId, cache);
      rows.push({ student: users.get(e.userId), ...g, progress: await this.progressFor(course.id, e.userId) });
    }
    rows.sort((a, b) => a.student.lastName.localeCompare(b.student.lastName));
    const marks = rows.map((r) => r.current).filter((x) => x !== null);
    return {
      course: { id: course.id, code: course.code, title: course.title }, items: cache.items, rows,
      summary: {
        students: rows.length,
        average: marks.length ? Math.round((marks.reduce((t, x) => t + x, 0) / marks.length) * 10) / 10 : null,
        passing: rows.filter((r) => r.current !== null && r.current >= 50).length,
        distinctions: rows.filter((r) => r.current !== null && r.current >= 75).length
      }
    };
  },

  async gradebookCsv(actor, { courseId }) {
    const gb = await this.gradebook(actor, { courseId });
    const headers = ['Student', 'Student number', 'Email', ...gb.items.map((i) => `${i.title} (${i.weight}%)`), 'Course mark', 'Result', 'Progress %'];
    const rows = gb.rows.map((r) => [r.student.name, r.student.studentNumber, r.student.email, ...r.items.map((i) => i.pct ?? (i.status === 'awaiting marking' ? 'to mark' : '')), r.current ?? '', r.band ?? '', r.progress]);
    return { filename: `${gb.course.code}-gradebook.csv`, csv: toCsv(headers, rows) };
  },

  /** Roster with signals that a student may need help. */
  async courseInsights(actor, { courseId }) {
    const gb = await this.gradebook(actor, { courseId });
    const now = this.now();
    const lastActive = new Map();
    const record = (uid, t) => { if (t && (!lastActive.get(uid) || t > lastActive.get(uid))) lastActive.set(uid, t); };
    (await this.store.all('lessonProgress', { courseId: Number(courseId) })).forEach((p) => record(p.userId, p.completedAt));
    (await this.store.all('submissions', { courseId: Number(courseId) })).forEach((s) => record(s.userId, s.submittedAt));
    (await this.store.all('attempts', { courseId: Number(courseId) })).forEach((a) => record(a.userId, a.startedAt));
    const students = gb.rows.map((r) => {
      const missing = r.items.filter((i) => i.status === 'missing').length;
      const reasons = [];
      if (r.current !== null && r.current < 50) reasons.push(`course mark ${r.current}%`);
      if (missing >= 1) reasons.push(`${missing} missed deadline${missing > 1 ? 's' : ''}`);
      if (r.progress < 40) reasons.push(`only ${r.progress}% of lessons done`);
      const last = lastActive.get(r.student.id) || null;
      if (!last || (new Date(now) - new Date(last)) / 86400000 > 14) reasons.push('no activity for 2 weeks');
      return { student: r.student, current: r.current, band: r.band, progress: r.progress, missing, lastActive: last, atRisk: reasons.length >= 2 || (r.current !== null && r.current < 40), reasons };
    });
    const items = gb.items.map((it) => {
      const vals = gb.rows.map((r) => r.items.find((x) => x.key === it.key)).filter((x) => x && x.status === 'marked');
      return { ...it, marked: vals.length, average: vals.length ? Math.round((vals.reduce((t, x) => t + x.pct, 0) / vals.length) * 10) / 10 : null };
    });
    return { course: gb.course, summary: { ...gb.summary, atRisk: students.filter((s) => s.atRisk).length }, students, items };
  }
};

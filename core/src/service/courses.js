import { bad, conflict, forbidden, notFound } from '../errors.js';
import * as v from '../validate.js';
import { parseCsv } from '../csv.js';

const STATUSES = ['draft', 'published', 'archived'];
const LEVELS = ['Undergraduate', 'Honours', 'Postgraduate'];

function courseFields(body, partial = false) {
  const f = {};
  const want = (k) => !partial || body[k] !== undefined;
  if (want('code')) f.code = v.text(body.code, 'Course code', { min: 3, max: 20 }).toUpperCase();
  if (want('title')) f.title = v.text(body.title, 'Title', { min: 3, max: 160 });
  if (want('summary')) f.summary = v.text(body.summary, 'Summary', { max: 300, optional: true });
  if (want('description')) f.description = v.text(body.description, 'Description', { max: 20000, optional: true });
  if (want('department')) f.department = v.text(body.department, 'Department', { max: 100 });
  if (want('credits')) f.credits = v.int(body.credits ?? 12, 'Credits', { min: 1, max: 60 });
  if (want('level')) f.level = v.oneOf(body.level || 'Undergraduate', 'Level', LEVELS);
  if (want('term')) f.term = v.text(body.term, 'Term', { max: 40, optional: true });
  if (want('capacity')) f.capacity = v.int(body.capacity, 'Capacity', { min: 1, max: 5000, optional: true });
  if (want('startDate')) f.startDate = v.date(body.startDate, 'Start date', { optional: true });
  if (want('endDate')) f.endDate = v.date(body.endDate, 'End date', { optional: true });
  if (want('schedule')) f.schedule = v.text(body.schedule, 'Schedule', { max: 120, optional: true });
  if (want('location')) f.location = v.text(body.location, 'Venue', { max: 120, optional: true });
  if (want('enrolmentOpen')) f.enrolmentOpen = body.enrolmentOpen === undefined ? true : v.bool(body.enrolmentOpen);
  if (f.startDate && f.endDate && f.endDate < f.startDate) throw bad('The end date must be after the start date.');
  return f;
}

export const courses = {
  /** Published courses with lecturer, seat count and whether the actor is enrolled. */
  async catalogue(actor, { q, department } = {}) {
    this.requireUser(actor);
    const [all, enrolments] = await Promise.all([this.store.all('courses', { status: 'published' }), this.store.all('enrolments', { status: 'active' })]);
    const lecturers = await this.usersById(all.map((c) => c.lecturerId));
    const query = String(q || '').toLowerCase();
    return all
      .filter((c) => (!department || c.department === department) && (!query || `${c.code} ${c.title} ${c.summary || ''}`.toLowerCase().includes(query)))
      .map((c) => {
        const enrolled = enrolments.filter((e) => e.courseId === c.id);
        return {
          ...c, lecturer: lecturers.get(c.lecturerId)?.name || 'TBA', enrolledCount: enrolled.length,
          isEnrolled: enrolled.some((e) => e.userId === actor.id), full: !!c.capacity && enrolled.length >= c.capacity
        };
      })
      .sort((a, b) => a.code.localeCompare(b.code));
  },

  /** Courses the actor takes (student), teaches (lecturer) or all of them (admin). */
  async myCourses(actor) {
    this.requireUser(actor);
    let list;
    if (actor.role === 'admin') list = await this.store.all('courses');
    else if (actor.role === 'lecturer') list = await this.store.all('courses', { lecturerId: actor.id });
    else {
      const mine = await this.store.all('enrolments', { userId: actor.id, status: 'active' });
      list = mine.length ? (await this.store.all('courses', { id: mine.map((e) => e.courseId) })).filter((c) => c.status === 'published') : [];
    }
    const lecturers = await this.usersById(list.map((c) => c.lecturerId));
    const out = [];
    for (const c of list) {
      const row = { ...c, lecturer: lecturers.get(c.lecturerId)?.name || 'Not assigned', enrolledCount: await this.store.count('enrolments', { courseId: c.id, status: 'active' }) };
      if (actor.role === 'student') {
        row.progress = await this.progressFor(c.id, actor.id);
        row.grade = (await this.gradeFor(c.id, actor.id)).current;
      }
      out.push(row);
    }
    return out.sort((a, b) => a.code.localeCompare(b.code));
  },

  async getCourse(actor, { id }) {
    const { course, manages } = await this.courseAccess(actor, id, 'view');
    const lecturer = course.lecturerId ? (await this.usersById([course.lecturerId])).get(course.lecturerId) : null;
    const modules = (await this.store.all('modules', { courseId: course.id })).sort((a, b) => a.position - b.position);
    const lessons = (await this.store.all('lessons', { courseId: course.id })).sort((a, b) => a.position - b.position);
    const done = manages ? [] : await this.store.all('lessonProgress', { courseId: course.id, userId: actor.id });
    const doneIds = new Set(done.map((d) => d.lessonId));
    const now = this.now();
    const visibleModules = modules.filter((m) => manages || (m.published && (!m.unlockAt || m.unlockAt <= now)));
    const lockedModules = manages ? [] : modules.filter((m) => m.published && m.unlockAt && m.unlockAt > now).map((m) => ({ id: m.id, title: m.title, unlockAt: m.unlockAt }));
    return {
      ...course, lecturer, manages,
      enrolledCount: await this.store.count('enrolments', { courseId: course.id, status: 'active' }),
      modules: visibleModules.map((m) => ({
        ...m,
        lessons: lessons.filter((l) => l.moduleId === m.id && (manages || l.published))
          .map(({ content, ...l }) => ({ ...l, words: content ? content.split(/\s+/).length : 0, done: doneIds.has(l.id) }))
      })),
      lockedModules,
      progress: manages ? null : await this.progressFor(course.id, actor.id)
    };
  },

  async createCourse(actor, body) {
    this.requireRole(actor, 'admin', 'lecturer');
    const f = courseFields(body);
    if (await this.store.one('courses', { code: f.code })) throw conflict('That course code is already in use.');
    let lecturerId = actor.role === 'lecturer' ? actor.id : v.int(body.lecturerId, 'Lecturer', { optional: true });
    if (lecturerId) {
      const l = await this.store.get('users', lecturerId);
      if (!l || l.role !== 'lecturer') throw bad('Choose a lecturer account.');
    }
    const course = await this.store.insert('courses', { ...f, lecturerId, status: 'draft', createdAt: this.now() });
    await this.audit(actor, 'create-course', 'course', course.id, course.code);
    return course;
  },

  async updateCourse(actor, { id, ...body }) {
    const { course } = await this.courseAccess(actor, id, 'manage');
    const f = courseFields(body, true);
    if (f.code && f.code !== course.code && (await this.store.one('courses', { code: f.code }))) throw conflict('That course code is already in use.');
    if (body.status !== undefined) f.status = v.oneOf(body.status, 'Status', STATUSES);
    if (body.lecturerId !== undefined) {
      if (actor.role !== 'admin') throw forbidden('Only an administrator can change the lecturer.');
      const lid = v.int(body.lecturerId, 'Lecturer', { optional: true });
      if (lid) {
        const l = await this.store.get('users', lid);
        if (!l || l.role !== 'lecturer') throw bad('Choose a lecturer account.');
      }
      f.lecturerId = lid;
    }
    const saved = await this.store.update('courses', course.id, f);
    await this.audit(actor, 'update-course', 'course', course.id, Object.keys(f).join(', '));
    return saved;
  },

  async enrol(actor, { courseId }) {
    this.requireRole(actor, 'student');
    return this.store.transaction(async (s) => {
      const course = await s.get('courses', courseId);
      if (!course || course.status !== 'published') throw notFound('Course not found.');
      if (!course.enrolmentOpen) throw bad('Enrolment for this course is closed.');
      const existing = await s.one('enrolments', { courseId: course.id, userId: actor.id });
      if (existing?.status === 'active') throw conflict('You are already enrolled in this course.');
      const count = await s.count('enrolments', { courseId: course.id, status: 'active' });
      if (course.capacity && count >= course.capacity) throw conflict('This course is full.');
      if (existing) await s.update('enrolments', existing.id, { status: 'active', enrolledAt: this.now() });
      else await s.insert('enrolments', { courseId: course.id, userId: actor.id, status: 'active', enrolledAt: this.now() });
      return { ok: true, message: `Enrolled in ${course.code}.` };
    });
  },

  async drop(actor, { courseId }) {
    this.requireRole(actor, 'student');
    const e = await this.store.one('enrolments', { courseId: Number(courseId), userId: actor.id, status: 'active' });
    if (!e) throw notFound('You are not enrolled in this course.');
    await this.store.update('enrolments', e.id, { status: 'dropped' });
    return { ok: true };
  },

  /** Admin or lecturer adds students by id or email. */
  async addStudents(actor, { courseId, emails = [], userIds = [] }) {
    const { course } = await this.courseAccess(actor, courseId, 'manage');
    const result = { added: 0, already: 0, problems: [] };
    const targets = [...userIds.map((id) => ({ id: Number(id) })), ...emails.map((e) => ({ email: String(e).trim().toLowerCase() }))];
    for (const t of targets) {
      const u = t.id ? await this.store.get('users', t.id) : await this.store.one('users', { email: t.email });
      if (!u) { result.problems.push(`${t.email || t.id}: no such user`); continue; }
      if (u.role !== 'student') { result.problems.push(`${u.email}: not a student account`); continue; }
      const e = await this.store.one('enrolments', { courseId: course.id, userId: u.id });
      if (e?.status === 'active') { result.already++; continue; }
      if (e) await this.store.update('enrolments', e.id, { status: 'active', enrolledAt: this.now() });
      else await this.store.insert('enrolments', { courseId: course.id, userId: u.id, status: 'active', enrolledAt: this.now() });
      result.added++;
    }
    if (result.added) await this.audit(actor, 'enrol-students', 'course', course.id, `${result.added} added`);
    return result;
  },

  async removeStudent(actor, { courseId, userId }) {
    const { course } = await this.courseAccess(actor, courseId, 'manage');
    const e = await this.store.one('enrolments', { courseId: course.id, userId: Number(userId), status: 'active' });
    if (!e) throw notFound('That student is not enrolled.');
    await this.store.update('enrolments', e.id, { status: 'dropped' });
    await this.audit(actor, 'unenrol-student', 'course', course.id, `user ${userId}`);
    return { ok: true };
  },

  /** CSV with email and course_code columns. */
  async importEnrolments(actor, { csv }) {
    this.requireRole(actor, 'admin');
    const rows = parseCsv(String(csv || ''));
    const result = { added: 0, already: 0, problems: [] };
    for (const [i, r] of rows.entries()) {
      const course = await this.store.one('courses', { code: String(r.course_code || '').trim().toUpperCase() });
      if (!course) { result.problems.push(`Row ${i + 2}: course "${r.course_code}" not found`); continue; }
      const res = await this.addStudents(actor, { courseId: course.id, emails: [r.email] });
      result.added += res.added; result.already += res.already;
      result.problems.push(...res.problems.map((p) => `Row ${i + 2}: ${p}`));
    }
    return result;
  },

  // ---------- content ----------

  async saveModule(actor, { courseId, id, ...body }) {
    const { course } = await this.courseAccess(actor, courseId, 'manage');
    const f = {
      title: v.text(body.title, 'Module title', { max: 160 }),
      summary: v.text(body.summary, 'Summary', { max: 600, optional: true }),
      published: body.published === undefined ? true : v.bool(body.published),
      unlockAt: v.date(body.unlockAt, 'Unlock date', { optional: true })
    };
    if (id) {
      const m = await this.store.get('modules', id);
      if (!m || m.courseId !== course.id) throw notFound('Module not found.');
      return this.store.update('modules', m.id, f);
    }
    const position = (await this.store.count('modules', { courseId: course.id })) + 1;
    return this.store.insert('modules', { ...f, courseId: course.id, position });
  },

  async deleteModule(actor, { id }) {
    const m = await this.store.get('modules', id);
    if (!m) throw notFound('Module not found.');
    await this.courseAccess(actor, m.courseId, 'manage');
    if (await this.store.count('lessons', { moduleId: m.id })) throw bad('Move or delete this module’s lessons first.');
    await this.store.remove('modules', { id: m.id });
    await this.renumber('modules', { courseId: m.courseId });
    return { ok: true };
  },

  /** Moves a module or lesson one place up or down. */
  async move(actor, { kind, id, direction }) {
    const table = v.oneOf(kind, 'Kind', ['modules', 'lessons']);
    const item = await this.store.get(table, id);
    if (!item) throw notFound();
    await this.courseAccess(actor, item.courseId, 'manage');
    const scope = table === 'modules' ? { courseId: item.courseId } : { moduleId: item.moduleId };
    const list = (await this.store.all(table, scope)).sort((a, b) => a.position - b.position);
    const i = list.findIndex((x) => x.id === item.id);
    const j = direction === 'up' ? i - 1 : i + 1;
    if (j < 0 || j >= list.length) return { ok: true };
    await this.store.update(table, list[i].id, { position: list[j].position });
    await this.store.update(table, list[j].id, { position: list[i].position });
    return { ok: true };
  },

  async renumber(table, scope) {
    const list = (await this.store.all(table, scope)).sort((a, b) => a.position - b.position);
    for (const [i, x] of list.entries()) if (x.position !== i + 1) await this.store.update(table, x.id, { position: i + 1 });
  },

  async getLesson(actor, { id }) {
    const lesson = await this.store.get('lessons', id);
    if (!lesson) throw notFound('Lesson not found.');
    const { manages } = await this.courseAccess(actor, lesson.courseId, 'view');
    const module = await this.store.get('modules', lesson.moduleId);
    if (!manages && (!lesson.published || !module.published || (module.unlockAt && module.unlockAt > this.now()))) throw forbidden('This lesson is not available yet.');
    // Previous and next lesson in course order, for navigation.
    const modules = (await this.store.all('modules', { courseId: lesson.courseId })).filter((m) => manages || (m.published && (!m.unlockAt || m.unlockAt <= this.now()))).sort((a, b) => a.position - b.position);
    const order = [];
    for (const m of modules) {
      const ls = (await this.store.all('lessons', { moduleId: m.id })).filter((l) => manages || l.published).sort((a, b) => a.position - b.position);
      order.push(...ls.map((l) => ({ id: l.id, title: l.title })));
    }
    const i = order.findIndex((l) => l.id === lesson.id);
    const done = manages ? false : !!(await this.store.one('lessonProgress', { lessonId: lesson.id, userId: actor.id }));
    return { ...lesson, module: { id: module.id, title: module.title }, prev: order[i - 1] || null, next: order[i + 1] || null, done, manages };
  },

  async saveLesson(actor, { courseId, id, ...body }) {
    const { course } = await this.courseAccess(actor, courseId, 'manage');
    const moduleId = v.int(body.moduleId, 'Module');
    const module = await this.store.get('modules', moduleId);
    if (!module || module.courseId !== course.id) throw bad('Choose a module in this course.');
    const resources = (Array.isArray(body.resources) ? body.resources : [])
      .filter((r) => r && (r.label || r.url))
      .map((r) => {
        const url = v.text(r.url, 'Resource link', { max: 500 });
        if (!/^https?:\/\//i.test(url)) throw bad('Resource links must start with http:// or https://');
        return { label: v.text(r.label, 'Resource name', { max: 120 }), url };
      });
    const videoUrl = v.text(body.videoUrl, 'Video link', { max: 500, optional: true });
    if (videoUrl && !/^https:\/\/(www\.)?(youtube\.com|youtu\.be|player\.vimeo\.com|vimeo\.com)\//i.test(videoUrl)) throw bad('Videos must be YouTube or Vimeo links.');
    const f = {
      moduleId, title: v.text(body.title, 'Lesson title', { max: 160 }),
      kind: v.oneOf(body.kind || 'reading', 'Type', ['reading', 'video', 'lab']),
      content: v.text(body.content, 'Lesson content', { max: 60000 }),
      videoUrl, durationMin: v.int(body.durationMin ?? 15, 'Duration', { min: 1, max: 600 }),
      resources, published: body.published === undefined ? true : v.bool(body.published)
    };
    if (id) {
      const l = await this.store.get('lessons', id);
      if (!l || l.courseId !== course.id) throw notFound('Lesson not found.');
      if (l.moduleId !== moduleId) f.position = (await this.store.count('lessons', { moduleId })) + 1;
      const saved = await this.store.update('lessons', l.id, f);
      if (l.moduleId !== moduleId) await this.renumber('lessons', { moduleId: l.moduleId });
      return saved;
    }
    const position = (await this.store.count('lessons', { moduleId })) + 1;
    return this.store.insert('lessons', { ...f, courseId: course.id, position });
  },

  async deleteLesson(actor, { id }) {
    const l = await this.store.get('lessons', id);
    if (!l) throw notFound('Lesson not found.');
    await this.courseAccess(actor, l.courseId, 'manage');
    await this.store.remove('lessonProgress', { lessonId: l.id });
    await this.store.remove('lessons', { id: l.id });
    await this.renumber('lessons', { moduleId: l.moduleId });
    return { ok: true };
  },

  async setLessonDone(actor, { id, done }) {
    const lesson = await this.getLesson(actor, { id });
    if (lesson.manages) return { ok: true };
    const existing = await this.store.one('lessonProgress', { lessonId: lesson.id, userId: actor.id });
    if (v.bool(done) && !existing) await this.store.insert('lessonProgress', { lessonId: lesson.id, userId: actor.id, courseId: lesson.courseId, completedAt: this.now() });
    if (!v.bool(done) && existing) await this.store.remove('lessonProgress', { id: existing.id });
    return { ok: true, progress: await this.progressFor(lesson.courseId, actor.id) };
  },

  /** Share of available lessons a student has completed, 0–100. */
  async progressFor(courseId, userId) {
    const now = this.now();
    const modules = (await this.store.all('modules', { courseId })).filter((m) => m.published && (!m.unlockAt || m.unlockAt <= now));
    const ids = new Set(modules.map((m) => m.id));
    const lessons = (await this.store.all('lessons', { courseId })).filter((l) => l.published && ids.has(l.moduleId));
    if (!lessons.length) return 0;
    const done = (await this.store.all('lessonProgress', { courseId, userId })).filter((p) => lessons.some((l) => l.id === p.lessonId));
    return Math.round((done.length / lessons.length) * 100);
  }
};

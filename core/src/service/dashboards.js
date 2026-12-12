import { notFound } from '../errors.js';

export const dashboards = {
  /** Upcoming deadlines across the actor's courses. */
  async calendar(actor, { from, days = 60 } = {}) {
    this.requireUser(actor);
    const start = from ? new Date(from) : new Date(new Date(this.now()).getTime() - 7 * 86400000);
    const end = new Date(start.getTime() + Number(days) * 86400000);
    const courses = await this.myCourses(actor);
    const events = [];
    for (const c of courses) {
      const manages = actor.role !== 'student';
      for (const a of await this.store.all('assignments', { courseId: c.id })) {
        if (!a.published && !manages) continue;
        if (a.dueAt && new Date(a.dueAt) >= start && new Date(a.dueAt) <= end) events.push({ type: 'assignment', id: a.id, courseId: c.id, course: c.code, title: a.title, at: a.dueAt });
      }
      for (const q of await this.store.all('quizzes', { courseId: c.id })) {
        if (!q.published && !manages) continue;
        if (q.opensAt && new Date(q.opensAt) >= start && new Date(q.opensAt) <= end) events.push({ type: `${q.kind}-opens`, id: q.id, courseId: c.id, course: c.code, title: `${q.title} opens`, at: q.opensAt });
        if (q.closesAt && new Date(q.closesAt) >= start && new Date(q.closesAt) <= end) events.push({ type: q.kind, id: q.id, courseId: c.id, course: c.code, title: `${q.title} closes`, at: q.closesAt });
      }
    }
    return events.sort((a, b) => a.at.localeCompare(b.at));
  },

  async studentDashboard(actor) {
    this.requireRole(actor, 'student');
    const courses = await this.myCourses(actor);
    const now = this.now();
    const todo = [];
    for (const c of courses) {
      for (const a of await this.listAssignments(actor, { courseId: c.id })) {
        if (!a.submission && (!a.dueAt || a.dueAt > now || a.allowLate)) todo.push({ type: 'assignment', id: a.id, courseId: c.id, course: c.code, title: a.title, due: a.dueAt, overdue: a.dueAt && a.dueAt < now });
      }
      for (const q of await this.listQuizzes(actor, { courseId: c.id })) {
        if (q.state === 'open' && q.attemptsUsed === 0) todo.push({ type: q.kind, id: q.id, courseId: c.id, course: c.code, title: q.title, due: q.closesAt, overdue: false });
      }
    }
    todo.sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
    const recentGrades = [];
    for (const c of courses) {
      const g = await this.gradeFor(c.id, actor.id);
      g.items.filter((i) => i.status === 'marked').forEach((i) => recentGrades.push({ ...i, course: c.code, courseId: c.id }));
    }
    return {
      courses, todo: todo.slice(0, 12),
      announcements: (await this.listAnnouncements(actor)).slice(0, 5),
      upcoming: (await this.calendar(actor, { from: now, days: 21 })).slice(0, 8),
      recentGrades: recentGrades.sort((a, b) => (b.due || '').localeCompare(a.due || '')).slice(0, 6)
    };
  },

  async lecturerDashboard(actor) {
    this.requireRole(actor, 'lecturer', 'admin');
    const courses = await this.myCourses(actor);
    const toMark = [];
    const atRisk = [];
    for (const c of courses.filter((x) => x.status !== 'archived')) {
      for (const a of await this.listAssignments(actor, { courseId: c.id })) if (a.toMark) toMark.push({ type: 'assignment', id: a.id, courseId: c.id, course: c.code, title: a.title, count: a.toMark });
      for (const q of await this.listQuizzes(actor, { courseId: c.id })) if (q.toMark) toMark.push({ type: q.kind, id: q.id, courseId: c.id, course: c.code, title: q.title, count: q.toMark });
      if (c.status === 'published') {
        const ins = await this.courseInsights(actor, { courseId: c.id });
        ins.students.filter((s) => s.atRisk).forEach((s) => atRisk.push({ ...s, course: c.code, courseId: c.id }));
      }
    }
    return {
      courses, toMark, atRisk: atRisk.slice(0, 15),
      upcoming: (await this.calendar(actor, { from: this.now(), days: 21 })).slice(0, 8),
      announcements: (await this.listAnnouncements(actor)).slice(0, 5)
    };
  },

  async adminStats(actor) {
    this.requireRole(actor, 'admin');
    const [users, courses, enrolments, subs, attempts, progress] = await Promise.all([
      this.store.all('users'), this.store.all('courses'), this.store.all('enrolments', { status: 'active' }),
      this.store.all('submissions'), this.store.all('attempts'), this.store.all('lessonProgress')
    ]);
    const weekAgo = new Date(new Date(this.now()).getTime() - 7 * 86400000).toISOString();
    const byDept = {};
    for (const c of courses.filter((x) => x.status === 'published')) {
      const d = (byDept[c.department] ||= { department: c.department, courses: 0, enrolments: 0 });
      d.courses++;
      d.enrolments += enrolments.filter((e) => e.courseId === c.id).length;
    }
    const perCourse = [];
    for (const c of courses.filter((x) => x.status === 'published')) {
      const gb = await this.gradebook(actor, { courseId: c.id });
      perCourse.push({ id: c.id, code: c.code, title: c.title, students: gb.summary.students, average: gb.summary.average, passRate: gb.summary.students ? Math.round((gb.summary.passing / gb.summary.students) * 100) : null });
    }
    return {
      users: { total: users.length, students: users.filter((u) => u.role === 'student').length, lecturers: users.filter((u) => u.role === 'lecturer').length, admins: users.filter((u) => u.role === 'admin').length, inactive: users.filter((u) => u.active === false).length, activeThisWeek: users.filter((u) => u.lastLoginAt && u.lastLoginAt >= weekAgo).length },
      courses: { total: courses.length, published: courses.filter((c) => c.status === 'published').length, draft: courses.filter((c) => c.status === 'draft').length, archived: courses.filter((c) => c.status === 'archived').length, unassigned: courses.filter((c) => !c.lecturerId && c.status !== 'archived').length },
      activity: { enrolments: enrolments.length, submissionsThisWeek: subs.filter((s) => s.submittedAt >= weekAgo).length, attemptsThisWeek: attempts.filter((a) => a.startedAt >= weekAgo).length, lessonsCompletedThisWeek: progress.filter((p) => p.completedAt >= weekAgo).length },
      byDepartment: Object.values(byDept).sort((a, b) => b.enrolments - a.enrolments),
      perCourse
    };
  },

  async roster(actor, { courseId }) {
    const { course } = await this.courseAccess(actor, courseId, 'manage');
    const enrolled = await this.store.all('enrolments', { courseId: course.id, status: 'active' });
    const users = await this.usersById(enrolled.map((e) => e.userId));
    return enrolled.map((e) => ({ ...users.get(e.userId), enrolledAt: e.enrolledAt })).sort((a, b) => a.lastName.localeCompare(b.lastName));
  },

  async lecturers(actor) {
    this.requireRole(actor, 'admin');
    return (await this.store.all('users', { role: 'lecturer' })).filter((u) => u.active !== false).map((u) => ({ id: u.id, name: `${u.title ? u.title + ' ' : ''}${u.firstName} ${u.lastName}`, department: u.department }));
  },

  async downloadFile(actor, { submissionId, index }) {
    const s = await this.getSubmission(actor, { id: submissionId });
    const f = (s.files || [])[Number(index)];
    if (!f) throw notFound('File not found.');
    return f;
  }
};

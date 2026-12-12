import { forbidden, notFound, unauthorised } from '../errors.js';

export const publicUser = (u) => u && ({
  id: u.id, email: u.email, role: u.role, firstName: u.firstName, lastName: u.lastName,
  name: `${u.title ? u.title + ' ' : ''}${u.firstName} ${u.lastName}`,
  studentNumber: u.studentNumber || null, department: u.department || null, title: u.title || null,
  bio: u.bio || null, active: u.active !== false, createdAt: u.createdAt, lastLoginAt: u.lastLoginAt || null
});

/** Shared helpers for every part of the service. */
export class Base {
  constructor(store, { now = () => new Date() } = {}) {
    this.store = store;
    this.clock = now;
  }

  now() {
    return this.clock().toISOString();
  }

  requireUser(actor) {
    if (!actor) throw unauthorised();
    return actor;
  }

  requireRole(actor, ...roles) {
    this.requireUser(actor);
    if (!roles.includes(actor.role)) throw forbidden();
    return actor;
  }

  /**
   * Loads a course and works out what the actor may do with it.
   * access: 'view' (enrolled student, its lecturer, or an admin) or 'manage' (its lecturer or an admin).
   */
  async courseAccess(actor, courseId, access = 'view') {
    this.requireUser(actor);
    const course = await this.store.get('courses', courseId);
    if (!course) throw notFound('Course not found.');
    const manages = actor.role === 'admin' || (actor.role === 'lecturer' && course.lecturerId === actor.id);
    if (access === 'manage') {
      if (!manages) throw forbidden('Only the course lecturer or an administrator can do that.');
      return { course, manages, enrolment: null };
    }
    if (manages) return { course, manages, enrolment: null };
    const enrolment = await this.store.one('enrolments', { courseId: course.id, userId: actor.id, status: 'active' });
    if (!enrolment || course.status === 'archived') throw forbidden('You are not enrolled in this course.');
    if (course.status !== 'published') throw forbidden('This course is not open yet.');
    return { course, manages, enrolment };
  }

  async audit(actor, action, entity, entityId, detail = '') {
    await this.store.insert('auditLog', {
      userId: actor?.id || null, action, entity, entityId: entityId ?? null, detail: String(detail).slice(0, 400), at: this.now()
    });
  }

  async usersById(ids) {
    const unique = [...new Set(ids.filter(Boolean))];
    const users = unique.length ? await this.store.all('users', { id: unique }) : [];
    return new Map(users.map((u) => [u.id, publicUser(u)]));
  }
}

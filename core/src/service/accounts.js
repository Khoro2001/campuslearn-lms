import bcrypt from 'bcryptjs';
import { bad, conflict, forbidden, notFound, unauthorised } from '../errors.js';
import * as v from '../validate.js';
import { publicUser } from './base.js';
import { parseCsv } from '../csv.js';

const ROLES = ['student', 'lecturer', 'admin'];

export const accounts = {
  async login(_actor, { email, password }) {
    const user = await this.store.one('users', { email: String(email || '').trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(String(password || ''), user.passwordHash))) throw unauthorised('Incorrect email or password.');
    if (user.active === false) throw forbidden('This account has been deactivated. Contact an administrator.');
    await this.store.update('users', user.id, { lastLoginAt: this.now() });
    return publicUser(user);
  },

  /** Self-registration creates a student account. */
  async register(_actor, body) {
    const email = v.email(body.email);
    const password = v.password(body.password);
    if (await this.store.one('users', { email })) throw conflict('An account with this email already exists.');
    const user = await this.store.insert('users', {
      email, passwordHash: await bcrypt.hash(password, 10), role: 'student',
      firstName: v.text(body.firstName, 'First name', { max: 80 }), lastName: v.text(body.lastName, 'Last name', { max: 80 }),
      studentNumber: v.text(body.studentNumber, 'Student number', { max: 30, optional: true }),
      department: v.text(body.department, 'Department', { max: 100, optional: true }), title: null, bio: null,
      active: true, createdAt: this.now(), lastLoginAt: this.now()
    });
    await this.audit(user, 'register', 'user', user.id);
    return publicUser(user);
  },

  async me(actor) {
    this.requireUser(actor);
    const u = await this.store.get('users', actor.id);
    if (!u || u.active === false) throw unauthorised();
    return publicUser(u);
  },

  async updateProfile(actor, body) {
    this.requireUser(actor);
    const patch = {
      firstName: v.text(body.firstName, 'First name', { max: 80 }),
      lastName: v.text(body.lastName, 'Last name', { max: 80 }),
      bio: v.text(body.bio, 'Bio', { max: 600, optional: true })
    };
    return publicUser(await this.store.update('users', actor.id, patch));
  },

  async changePassword(actor, { current, password }) {
    this.requireUser(actor);
    const u = await this.store.get('users', actor.id);
    if (!(await bcrypt.compare(String(current || ''), u.passwordHash))) throw bad('Your current password is not correct.');
    await this.store.update('users', actor.id, { passwordHash: await bcrypt.hash(v.password(password), 10) });
    await this.audit(actor, 'change-password', 'user', actor.id);
    return { ok: true };
  },

  // ---------- administration ----------

  async listUsers(actor, { role, q } = {}) {
    this.requireRole(actor, 'admin');
    const users = await this.store.all('users', role ? { role } : {});
    const enrolments = await this.store.all('enrolments', { status: 'active' });
    const courses = await this.store.all('courses');
    const query = String(q || '').toLowerCase();
    return users
      .filter((u) => !query || `${u.firstName} ${u.lastName} ${u.email} ${u.studentNumber || ''}`.toLowerCase().includes(query))
      .map((u) => ({
        ...publicUser(u),
        enrolments: enrolments.filter((e) => e.userId === u.id).length,
        teaching: courses.filter((c) => c.lecturerId === u.id && c.status !== 'archived').length
      }))
      .sort((a, b) => ROLES.indexOf(b.role) - ROLES.indexOf(a.role) || a.lastName.localeCompare(b.lastName));
  },

  async createUser(actor, body) {
    this.requireRole(actor, 'admin');
    const email = v.email(body.email);
    if (await this.store.one('users', { email })) throw conflict('An account with this email already exists.');
    const user = await this.store.insert('users', {
      email, passwordHash: await bcrypt.hash(v.password(body.password), 10), role: v.oneOf(body.role, 'Role', ROLES),
      firstName: v.text(body.firstName, 'First name', { max: 80 }), lastName: v.text(body.lastName, 'Last name', { max: 80 }),
      title: v.text(body.title, 'Title', { max: 20, optional: true }),
      studentNumber: v.text(body.studentNumber, 'Student number', { max: 30, optional: true }),
      department: v.text(body.department, 'Department', { max: 100, optional: true }), bio: null,
      active: true, createdAt: this.now(), lastLoginAt: null
    });
    await this.audit(actor, 'create-user', 'user', user.id, `${user.email} as ${user.role}`);
    return publicUser(user);
  },

  async updateUser(actor, { id, ...body }) {
    this.requireRole(actor, 'admin');
    const user = await this.store.get('users', id);
    if (!user) throw notFound('User not found.');
    const patch = {};
    if (body.role !== undefined) {
      if (user.id === actor.id) throw bad('You cannot change your own role.');
      patch.role = v.oneOf(body.role, 'Role', ROLES);
    }
    if (body.active !== undefined) {
      if (user.id === actor.id) throw bad('You cannot deactivate yourself.');
      patch.active = v.bool(body.active);
    }
    for (const [k, label, max] of [['firstName', 'First name', 80], ['lastName', 'Last name', 80], ['department', 'Department', 100], ['title', 'Title', 20], ['studentNumber', 'Student number', 30]]) {
      if (body[k] !== undefined) patch[k] = v.text(body[k], label, { max, optional: !['firstName', 'lastName'].includes(k) });
    }
    if (body.email !== undefined) {
      const email = v.email(body.email);
      const other = await this.store.one('users', { email });
      if (other && other.id !== user.id) throw conflict('Another account already uses that email.');
      patch.email = email;
    }
    const saved = await this.store.update('users', user.id, patch);
    await this.audit(actor, 'update-user', 'user', user.id, Object.keys(patch).join(', '));
    return publicUser(saved);
  },

  async resetPassword(actor, { id, password }) {
    this.requireRole(actor, 'admin');
    const user = await this.store.get('users', id);
    if (!user) throw notFound('User not found.');
    await this.store.update('users', user.id, { passwordHash: await bcrypt.hash(v.password(password), 10) });
    await this.audit(actor, 'reset-password', 'user', user.id, user.email);
    return { ok: true };
  },

  /**
   * Creates users from CSV: email, first_name, last_name, role, student_number, department, password.
   * Existing emails are skipped; every row is checked and problems are reported per row.
   */
  async importUsers(actor, { csv }) {
    this.requireRole(actor, 'admin');
    const rows = parseCsv(String(csv || ''));
    const result = { created: 0, skipped: 0, problems: [] };
    for (const [i, r] of rows.entries()) {
      try {
        const email = v.email(r.email);
        if (await this.store.one('users', { email })) { result.skipped++; continue; }
        await this.createUser(actor, {
          email, firstName: r.first_name, lastName: r.last_name, role: (r.role || 'student').toLowerCase(),
          studentNumber: r.student_number, department: r.department, title: r.title, password: r.password || 'Welcome2026'
        });
        result.created++;
      } catch (e) {
        result.problems.push(`Row ${i + 2}: ${e.message}`);
      }
    }
    return result;
  },

  async auditTrail(actor, { limit = 200 } = {}) {
    this.requireRole(actor, 'admin');
    const rows = (await this.store.all('auditLog')).sort((a, b) => b.id - a.id).slice(0, Math.min(1000, Number(limit) || 200));
    const users = await this.usersById(rows.map((r) => r.userId));
    return rows.map((r) => ({ ...r, user: users.get(r.userId)?.name || 'System' }));
  }
};

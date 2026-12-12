import { forbidden, notFound } from '../errors.js';
import * as v from '../validate.js';

export const community = {
  async listAnnouncements(actor, { courseId } = {}) {
    this.requireUser(actor);
    let rows;
    if (courseId) {
      await this.courseAccess(actor, courseId, 'view');
      rows = await this.store.all('announcements', { courseId: Number(courseId) });
    } else {
      // Campus-wide announcements plus those from the actor's courses.
      const mine = (await this.myCourses(actor)).map((c) => c.id);
      rows = (await this.store.all('announcements')).filter((a) => a.courseId === null || mine.includes(a.courseId));
    }
    const users = await this.usersById(rows.map((r) => r.authorId));
    const courses = new Map((await this.store.all('courses')).map((c) => [c.id, c.code]));
    return rows
      .map((r) => ({ ...r, author: users.get(r.authorId)?.name || 'CampusLearn', course: r.courseId ? courses.get(r.courseId) : 'Campus' }))
      .sort((a, b) => (b.pinned - a.pinned) || b.createdAt.localeCompare(a.createdAt));
  },

  async postAnnouncement(actor, { courseId, title, body, pinned }) {
    if (courseId) await this.courseAccess(actor, courseId, 'manage');
    else this.requireRole(actor, 'admin');
    const a = await this.store.insert('announcements', {
      courseId: courseId ? Number(courseId) : null, authorId: actor.id,
      title: v.text(title, 'Title', { max: 160 }), body: v.text(body, 'Message', { max: 10000 }), pinned: v.bool(pinned), createdAt: this.now()
    });
    await this.audit(actor, 'announce', 'announcement', a.id, a.title);
    return a;
  },

  async deleteAnnouncement(actor, { id }) {
    const a = await this.store.get('announcements', id);
    if (!a) throw notFound();
    if (a.courseId) await this.courseAccess(actor, a.courseId, 'manage');
    else this.requireRole(actor, 'admin');
    await this.store.remove('announcements', { id: a.id });
    return { ok: true };
  },

  async listThreads(actor, { courseId }) {
    const { course } = await this.courseAccess(actor, courseId, 'view');
    const threads = await this.store.all('threads', { courseId: course.id });
    const posts = threads.length ? await this.store.all('posts', { threadId: threads.map((t) => t.id) }) : [];
    const users = await this.usersById(threads.map((t) => t.authorId));
    return threads
      .map((t) => ({ ...t, author: users.get(t.authorId)?.name, authorRole: users.get(t.authorId)?.role, replies: posts.filter((p) => p.threadId === t.id).length, answered: posts.some((p) => p.threadId === t.id && p.isAnswer) }))
      .sort((a, b) => (b.pinned - a.pinned) || b.lastActivityAt.localeCompare(a.lastActivityAt));
  },

  async getThread(actor, { id }) {
    const t = await this.store.get('threads', id);
    if (!t) throw notFound('Discussion not found.');
    const { manages } = await this.courseAccess(actor, t.courseId, 'view');
    const posts = (await this.store.all('posts', { threadId: t.id })).sort((a, b) => a.id - b.id);
    const users = await this.usersById([t.authorId, ...posts.map((p) => p.authorId)]);
    return {
      ...t, manages, author: users.get(t.authorId),
      posts: posts.map((p) => ({ ...p, author: users.get(p.authorId), canDelete: manages || p.authorId === actor.id }))
    };
  },

  async startThread(actor, { courseId, title, body }) {
    const { course } = await this.courseAccess(actor, courseId, 'view');
    const now = this.now();
    return this.store.insert('threads', {
      courseId: course.id, authorId: actor.id, title: v.text(title, 'Title', { min: 4, max: 160 }),
      body: v.text(body, 'Message', { max: 10000 }), pinned: false, locked: false, createdAt: now, lastActivityAt: now
    });
  },

  async reply(actor, { threadId, body }) {
    const t = await this.store.get('threads', threadId);
    if (!t) throw notFound('Discussion not found.');
    const { manages } = await this.courseAccess(actor, t.courseId, 'view');
    if (t.locked && !manages) throw forbidden('This discussion is locked.');
    const now = this.now();
    const p = await this.store.insert('posts', { threadId: t.id, authorId: actor.id, body: v.text(body, 'Reply', { max: 10000 }), createdAt: now, editedAt: null, isAnswer: false });
    await this.store.update('threads', t.id, { lastActivityAt: now });
    return p;
  },

  /** Lecturer tools: pin, lock, mark a reply as the answer. */
  async moderateThread(actor, { id, pinned, locked }) {
    const t = await this.store.get('threads', id);
    if (!t) throw notFound();
    await this.courseAccess(actor, t.courseId, 'manage');
    const patch = {};
    if (pinned !== undefined) patch.pinned = v.bool(pinned);
    if (locked !== undefined) patch.locked = v.bool(locked);
    return this.store.update('threads', t.id, patch);
  },

  async markAnswer(actor, { postId, isAnswer }) {
    const p = await this.store.get('posts', postId);
    if (!p) throw notFound();
    const t = await this.store.get('threads', p.threadId);
    await this.courseAccess(actor, t.courseId, 'manage');
    return this.store.update('posts', p.id, { isAnswer: v.bool(isAnswer) });
  },

  async deletePost(actor, { id }) {
    const p = await this.store.get('posts', id);
    if (!p) throw notFound();
    const t = await this.store.get('threads', p.threadId);
    const { manages } = await this.courseAccess(actor, t.courseId, 'view');
    if (!manages && p.authorId !== actor.id) throw forbidden();
    await this.store.remove('posts', { id: p.id });
    return { ok: true };
  },

  async deleteThread(actor, { id }) {
    const t = await this.store.get('threads', id);
    if (!t) throw notFound();
    const { manages } = await this.courseAccess(actor, t.courseId, 'view');
    if (!manages && t.authorId !== actor.id) throw forbidden();
    await this.store.remove('posts', { threadId: t.id });
    await this.store.remove('threads', { id: t.id });
    return { ok: true };
  }
};

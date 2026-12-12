import bcrypt from 'bcryptjs';
import { CampusLearn } from '../src/index.js';
import { MemoryStore } from '../src/store/memory.js';

/** A fresh service with a controllable clock and a few people. Pass a store to test another backend. */
export async function setup(store = new MemoryStore()) {
  let now = new Date('2026-03-02T08:00:00Z');
  const app = new CampusLearn(store, { now: () => new Date(now) });
  const hash = await bcrypt.hash('Passw0rd!', 4);
  const mk = (email, role, firstName, lastName, extra = {}) =>
    store.insert('users', { email, passwordHash: hash, role, firstName, lastName, active: true, createdAt: now.toISOString(), ...extra });
  const admin = await mk(`admin${Math.random()}@t.ac.za`, 'admin', 'Ada', 'Admin');
  const lect = await mk(`lect${Math.random()}@t.ac.za`, 'lecturer', 'Lee', 'Lecturer', { title: 'Dr' });
  const other = await mk(`other${Math.random()}@t.ac.za`, 'lecturer', 'Olu', 'Other');
  const s1 = await mk(`s1${Math.random()}@t.ac.za`, 'student', 'Sipho', 'Student');
  const s2 = await mk(`s2${Math.random()}@t.ac.za`, 'student', 'Thandi', 'Two');
  const course = await app.createCourse(admin, { code: `T${Math.floor(Math.random() * 1e6)}`, title: 'Testing 101', department: 'Computing', lecturerId: lect.id, capacity: 2 });
  await app.updateCourse(admin, { id: course.id, status: 'published' });
  return {
    app, store, admin, lect, other, s1, s2, course,
    setNow: (iso) => { now = new Date(iso); },
    later: (ms) => { now = new Date(now.getTime() + ms); }
  };
}

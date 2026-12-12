import { describe, expect, it } from 'vitest';
import { CampusLearn, MemoryStore } from '../src/index.js';
import { seed, PASSWORD } from '../seed/index.js';

describe('sample university', () => {
  it('creates a working university that every role can use', async () => {
    const store = new MemoryStore();
    const now = new Date();
    const demo = await seed(store, { now, hashRounds: 4 });
    const app = new CampusLearn(store, { now: () => now });
    const [studentAcc, lectAcc, , adminAcc] = demo.accounts;

    const student = await app.login(null, { email: studentAcc.email, password: PASSWORD });
    const dash = await app.studentDashboard(student);
    expect(dash.courses.map((c) => c.code)).toEqual(expect.arrayContaining(['CS101', 'DB201', 'DE301', 'WD201']));
    expect(dash.todo.length).toBeGreaterThan(2);
    const cs = dash.courses.find((c) => c.code === 'CS101');
    const course = await app.getCourse(student, { id: cs.id });
    expect(course.modules.length).toBe(4);           // module 5 unlocks next week
    expect(course.lockedModules[0].title).toBe('Functions');
    const lesson = await app.getLesson(student, { id: course.modules[0].lessons[0].id });
    expect(lesson.content).toMatch(/# What a program is/);
    const quizzes = await app.listQuizzes(student, { courseId: cs.id });
    const open = quizzes.find((q) => q.state === 'open');
    const { id } = await app.startAttempt(student, { quizId: open.id });
    expect((await app.getAttempt(student, { id })).questions.length).toBe(6);

    const lecturer = await app.login(null, { email: lectAcc.email, password: PASSWORD });
    const ld = await app.lecturerDashboard(lecturer);
    expect(ld.toMark.length).toBeGreaterThan(0);
    expect(ld.atRisk.length).toBeGreaterThan(0);
    const gb = await app.gradebook(lecturer, { courseId: cs.id });
    expect(gb.rows.length).toBe(22);
    expect(gb.summary.average).toBeGreaterThan(30);

    const admin = await app.login(null, { email: adminAcc.email, password: PASSWORD });
    const stats = await app.adminStats(admin);
    expect(stats.users.students).toBe(24);
    expect(stats.courses.draft).toBe(1);
  });
});

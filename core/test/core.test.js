import { describe, expect, it } from 'vitest';
import { setup } from './helpers.js';
import { markAnswer } from '../src/index.js';

// STORE=mssql runs the same tests against SQL Server (see .github/workflows/ci.yml).
const store = process.env.STORE === 'mssql' ? (await import('./mssql-store.js')).makeStore : null;
const fresh = async () => setup(store ? await store() : undefined);
const HOUR = 3600000;

describe('accounts', () => {
  it('registers students, refuses weak passwords and duplicate emails, and signs in', async () => {
    const { app } = await fresh();
    const email = `new${Math.random()}@t.ac.za`;
    await expect(app.register(null, { email, password: 'short', firstName: 'A', lastName: 'B' })).rejects.toThrow(/at least 8/);
    const u = await app.register(null, { email, password: 'GoodPass1', firstName: 'Ana', lastName: 'Bee', role: 'admin' });
    expect(u.role).toBe('student');
    await expect(app.register(null, { email, password: 'GoodPass1', firstName: 'A', lastName: 'B' })).rejects.toThrow(/already exists/);
    await expect(app.login(null, { email, password: 'wrong' })).rejects.toThrow(/Incorrect/);
    expect((await app.login(null, { email: email.toUpperCase(), password: 'GoodPass1' })).id).toBe(u.id);
  });

  it('only admins manage users, and deactivated users cannot sign in', async () => {
    const { app, admin, s1 } = await fresh();
    await expect(app.listUsers(s1)).rejects.toThrow(/access/);
    await expect(app.updateUser(admin, { id: admin.id, role: 'student' })).rejects.toThrow(/own role/);
    await app.updateUser(admin, { id: s1.id, active: false });
    await expect(app.login(null, { email: s1.email, password: 'Passw0rd!' })).rejects.toThrow(/deactivated/);
  });

  it('imports users from CSV and reports bad rows', async () => {
    const { app, admin } = await fresh();
    const csv = `email,first_name,last_name,role,student_number\nz${Math.random()}@t.ac.za,Zola,Zulu,student,ST1\nbroken,,,student,\n`;
    const r = await app.importUsers(admin, { csv });
    expect(r.created).toBe(1);
    expect(r.problems[0]).toMatch(/Row 3/);
  });
});

describe('enrolment', () => {
  it('enforces capacity, closed enrolment and duplicate enrolments', async () => {
    const { app, admin, s1, s2, course } = await fresh();
    await app.enrol(s1, { courseId: course.id });
    await expect(app.enrol(s1, { courseId: course.id })).rejects.toThrow(/already enrolled/);
    await app.enrol(s2, { courseId: course.id });
    const extra = await app.register(null, { email: `x${Math.random()}@t.ac.za`, password: 'GoodPass1', firstName: 'Xo', lastName: 'Ex' });
    await expect(app.enrol(extra, { courseId: course.id })).rejects.toThrow(/full/);
    await app.updateCourse(admin, { id: course.id, capacity: 10, enrolmentOpen: false });
    await expect(app.enrol(extra, { courseId: course.id })).rejects.toThrow(/closed/);
  });

  it('keeps unenrolled students and other lecturers out', async () => {
    const { app, s1, other, course } = await fresh();
    await expect(app.getCourse(s1, { id: course.id })).rejects.toThrow(/not enrolled/);
    await expect(app.saveModule(other, { courseId: course.id, title: 'Hack' })).rejects.toThrow(/Only the course lecturer/);
  });
});

describe('content and progress', () => {
  it('hides unpublished and locked modules from students and tracks progress', async () => {
    const { app, lect, s1, course, later } = await fresh();
    await app.enrol(s1, { courseId: course.id });
    const m1 = await app.saveModule(lect, { courseId: course.id, title: 'Week 1' });
    const m2 = await app.saveModule(lect, { courseId: course.id, title: 'Week 2', unlockAt: new Date(Date.parse('2026-03-09T00:00:00Z')).toISOString() });
    await app.saveModule(lect, { courseId: course.id, title: 'Draft', published: false });
    const l1 = await app.saveLesson(lect, { courseId: course.id, moduleId: m1.id, title: 'Intro', content: '# Hello' });
    await app.saveLesson(lect, { courseId: course.id, moduleId: m1.id, title: 'Second', content: 'More' });
    const l3 = await app.saveLesson(lect, { courseId: course.id, moduleId: m2.id, title: 'Later', content: 'Later' });
    let view = await app.getCourse(s1, { id: course.id });
    expect(view.modules.map((m) => m.title)).toEqual(['Week 1']);
    expect(view.lockedModules[0].title).toBe('Week 2');
    await expect(app.getLesson(s1, { id: l3.id })).rejects.toThrow(/not available/);
    const r = await app.setLessonDone(s1, { id: l1.id, done: true });
    expect(r.progress).toBe(50);
    later(8 * 24 * HOUR);
    view = await app.getCourse(s1, { id: course.id });
    expect(view.progress).toBe(33);
    expect((await app.getLesson(s1, { id: l1.id })).next.title).toBe('Second');
  });

  it('rejects unsafe links in lessons', async () => {
    const { app, lect, course } = await fresh();
    const m = await app.saveModule(lect, { courseId: course.id, title: 'M' });
    await expect(app.saveLesson(lect, { courseId: course.id, moduleId: m.id, title: 'Bad', content: 'x', resources: [{ label: 'x', url: 'javascript:alert(1)' }] })).rejects.toThrow(/http/);
    await expect(app.saveLesson(lect, { courseId: course.id, moduleId: m.id, title: 'Bad', content: 'x', videoUrl: 'https://evil.example/v' })).rejects.toThrow(/YouTube/);
  });
});

describe('assignments', () => {
  it('accepts on-time and late work, applies the late penalty, and blocks resubmission after marking', async () => {
    const { app, lect, s1, s2, course, later } = await fresh();
    await app.enrol(s1, { courseId: course.id });
    await app.enrol(s2, { courseId: course.id });
    const a = await app.saveAssignment(lect, { courseId: course.id, title: 'Essay', instructions: 'Write', dueAt: '2026-03-05T21:00:00Z', points: 50, latePenaltyPerDay: 10 });
    await expect(app.submit(s1, { assignmentId: a.id })).rejects.toThrow(/Write an answer/);
    const sub1 = await app.submit(s1, { assignmentId: a.id, text: 'Draft' });
    const sub1b = await app.submit(s1, { assignmentId: a.id, text: 'Final', files: [{ name: 'essay.pdf', type: 'application/pdf', data: 'aGVsbG8=' }] });
    expect(sub1b.id).toBe(sub1.id);
    expect(sub1b.attempt).toBe(2);
    await expect(app.submit(s2, { assignmentId: a.id, text: 'x', files: [{ name: 'virus.exe', data: 'AA==' }] })).rejects.toThrow(/not accepted/);
    later(5 * 24 * HOUR); // two days after the due date
    const late = await app.submit(s2, { assignmentId: a.id, text: 'Sorry' });
    expect(late.late).toBe(true);
    const g = await app.grade(lect, { submissionId: late.id, score: 40, feedback: 'Good' });
    expect(g.score).toBe(32); // 40 minus 2 days × 10%
    await expect(app.submit(s2, { assignmentId: a.id, text: 'again' })).rejects.toThrow(/already been marked/);
    await expect(app.grade(lect, { submissionId: sub1.id, score: 60 })).rejects.toThrow(/at most 50/);
    const list = await app.submissionsFor(lect, { assignmentId: a.id });
    expect(list.rows).toHaveLength(2);
    expect(list.rows[0].submission.files[0].data).toBeUndefined(); // file contents are not sent in lists
  });

  it('refuses late work when late submissions are off', async () => {
    const { app, lect, s1, course, later } = await fresh();
    await app.enrol(s1, { courseId: course.id });
    const a = await app.saveAssignment(lect, { courseId: course.id, title: 'Lab', instructions: 'Do', dueAt: '2026-03-03T08:00:00Z', allowLate: false });
    later(2 * 24 * HOUR);
    await expect(app.submit(s1, { assignmentId: a.id, text: 'x' })).rejects.toThrow(/late submissions are not accepted/);
  });
});

describe('quizzes and tests', () => {
  const questions = [
    { type: 'single', prompt: '2 + 2?', options: [{ id: 'a', text: '3' }, { id: 'b', text: '4' }], answer: 'b', points: 2 },
    { type: 'multiple', prompt: 'Primes?', options: [{ id: 'a', text: '2' }, { id: 'b', text: '3' }, { id: 'c', text: '4' }], answer: ['a', 'b'], points: 2 },
    { type: 'truefalse', prompt: 'SQL is a language', answer: true, points: 1 },
    { type: 'short', prompt: 'Keyword to filter rows?', answer: 'WHERE', points: 1 },
    { type: 'numeric', prompt: 'Pi to 2 decimals', answer: { value: 3.14, tolerance: 0.005 }, points: 1 },
    { type: 'essay', prompt: 'Explain normalisation', points: 3 }
  ];

  it('marks every question type', () => {
    const q = (i) => ({ ...questions[i], answer: questions[i].type === 'short' ? ['WHERE'] : questions[i].answer });
    expect(markAnswer(q(0), 'b')).toBe(2);
    expect(markAnswer(q(1), ['a'])).toBe(1);
    expect(markAnswer(q(1), ['a', 'c'])).toBe(0);
    expect(markAnswer(q(3), '  where ')).toBe(1);
    expect(markAnswer(q(4), '3,14')).toBe(1);
    expect(markAnswer(q(5), 'text')).toBeNull();
  });

  it('runs a timed test: window, attempt limit, time limit, auto-marking, manual marking and results', async () => {
    const { app, lect, s1, course, later, setNow } = await fresh();
    await app.enrol(s1, { courseId: course.id });
    const quiz = await app.saveQuiz(lect, { courseId: course.id, title: 'Test 1', kind: 'test', timeLimitMin: 30, attemptsAllowed: 1, opensAt: '2026-03-02T09:00:00Z', closesAt: '2026-03-02T12:00:00Z', showAnswers: 'immediately', published: true, questions });
    await expect(app.startAttempt(s1, { quizId: quiz.id })).rejects.toThrow(/not opened/);
    setNow('2026-03-02T09:05:00Z');
    const { id } = await app.startAttempt(s1, { quizId: quiz.id });
    const view = await app.getAttempt(s1, { id });
    expect(view.questions[0].answer).toBeUndefined(); // answers hidden while taking it
    expect(new Date(view.deadlineAt) - new Date(view.startedAt)).toBe(30 * 60000);
    const qids = Object.fromEntries(view.questions.map((q) => [q.prompt, q.id]));
    await app.saveAnswers(s1, { id, answers: { [qids['2 + 2?']]: 'b', [qids['Primes?']]: ['a', 'b'] } });
    later(40 * 60000); // past the time limit
    const done = await app.submitAttempt(s1, { id, answers: { [qids['SQL is a language']]: true } });
    expect(done.score).toBe(4); // only what was saved in time counts
    expect(done.needsMarking).toBe(true);
    expect(done.reveal).toBe(true);
    await expect(app.startAttempt(s1, { quizId: quiz.id })).rejects.toThrow(/used all 1 attempt/);
    const marked = await app.markAttempt(lect, { id, marks: { [qids['Explain normalisation']]: 2 } });
    expect(marked.score).toBe(6);
    expect(marked.needsMarking).toBe(false);
    const res = await app.quizResults(lect, { quizId: quiz.id });
    expect(res.summary.attempts).toBe(1);
    expect(res.items.find((i) => i.prompt === '2 + 2?').correctRate).toBe(100);
    await expect(app.saveQuiz(lect, { courseId: course.id, id: quiz.id, title: 'Test 1', published: true, questions: questions.slice(1) })).rejects.toThrow(/cannot change its questions|not its questions/);
  });

  it('validates questions when building a quiz', async () => {
    const { app, lect, course } = await fresh();
    await expect(app.saveQuiz(lect, { courseId: course.id, title: 'Q', published: true, questions: [{ type: 'single', prompt: 'x', options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }], answer: 'z' }] })).rejects.toThrow(/correct option/);
    await expect(app.saveQuiz(lect, { courseId: course.id, title: 'Q', published: true, questions: [] })).rejects.toThrow(/at least one question/);
  });
});

describe('gradebook and insights', () => {
  it('weights marks, counts missed deadlines as zero and flags students at risk', async () => {
    const { app, lect, s1, s2, course, later } = await fresh();
    await app.enrol(s1, { courseId: course.id });
    await app.enrol(s2, { courseId: course.id });
    const a = await app.saveAssignment(lect, { courseId: course.id, title: 'A1', instructions: 'x', dueAt: '2026-03-03T08:00:00Z', points: 10, weight: 40 });
    const q = await app.saveQuiz(lect, { courseId: course.id, title: 'Q1', weight: 60, published: true, closesAt: '2026-03-04T08:00:00Z', questions: [{ type: 'truefalse', prompt: 'True?', answer: true, points: 1 }] });
    const sub = await app.submit(s1, { assignmentId: a.id, text: 'mine' });
    await app.grade(lect, { submissionId: sub.id, score: 5 });
    const { id } = await app.startAttempt(s1, { quizId: q.id });
    const att = await app.getAttempt(s1, { id });
    await app.submitAttempt(s1, { id, answers: { [att.questions[0].id]: true } });
    later(5 * 24 * HOUR);
    const mine = await app.myGrades(s1, { courseId: course.id });
    expect(mine.current).toBe(80); // 50% × 40 + 100% × 60
    expect(mine.band).toBe('Distinction');
    const gb = await app.gradebook(lect, { courseId: course.id });
    const two = gb.rows.find((r) => r.student.id === s2.id);
    expect(two.current).toBe(0);
    expect(two.items.every((i) => i.status === 'missing')).toBe(true);
    const ins = await app.courseInsights(lect, { courseId: course.id });
    expect(ins.students.find((s) => s.student.id === s2.id).atRisk).toBe(true);
    const csv = await app.gradebookCsv(lect, { courseId: course.id });
    expect(csv.csv.split('\r\n')[0]).toMatch(/^Student,Student number,Email,A1 \(40%\),Q1 \(60%\),Course mark/);
  });
});

describe('discussions and announcements', () => {
  it('lets enrolled people discuss, and lecturers moderate', async () => {
    const { app, lect, s1, s2, course } = await fresh();
    await app.enrol(s1, { courseId: course.id });
    await app.enrol(s2, { courseId: course.id });
    const t = await app.startThread(s1, { courseId: course.id, title: 'Help with joins', body: 'How?' });
    const p = await app.reply(lect, { threadId: t.id, body: 'Like this' });
    await app.markAnswer(lect, { postId: p.id, isAnswer: true });
    await app.moderateThread(lect, { id: t.id, locked: true });
    await expect(app.reply(s2, { threadId: t.id, body: 'me too' })).rejects.toThrow(/locked/);
    await expect(app.deletePost(s2, { id: p.id })).rejects.toThrow(/access/);
    expect((await app.listThreads(s1, { courseId: course.id }))[0].answered).toBe(true);
    await app.postAnnouncement(lect, { courseId: course.id, title: 'Test moved', body: 'Now Friday', pinned: true });
    await expect(app.postAnnouncement(s1, { courseId: course.id, title: 'x', body: 'y' })).rejects.toThrow();
    expect((await app.listAnnouncements(s1))[0].title).toBe('Test moved');
  });
});

describe('dashboards', () => {
  it('builds the student, lecturer and admin views', async () => {
    const { app, admin, lect, s1, course } = await fresh();
    await app.enrol(s1, { courseId: course.id });
    await app.saveAssignment(lect, { courseId: course.id, title: 'Due soon', instructions: 'x', dueAt: '2026-03-06T08:00:00Z' });
    const sd = await app.studentDashboard(s1);
    expect(sd.todo[0].title).toBe('Due soon');
    expect(sd.upcoming.length).toBe(1);
    const ld = await app.lecturerDashboard(lect);
    expect(ld.courses[0].id).toBe(course.id);
    const st = await app.adminStats(admin);
    expect(st.courses.published).toBeGreaterThanOrEqual(1);
    expect((await app.auditTrail(admin)).length).toBeGreaterThan(0);
  });
});

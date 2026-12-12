// Builds the sample university in any store (memory or SQL Server).
import bcrypt from 'bcryptjs';
import { LESSONS } from './content.generated.js';
import { ANNOUNCEMENTS, ASSIGNMENTS, COURSES, PASSWORD, QUIZZES, STAFF, STUDENT_NAMES, THREADS } from './catalogue.js';
import { markAnswer } from '../src/service/quizzes.js';
import { latePenalty } from '../src/service/assignments.js';
import { rng } from '../src/rng.js';

export { PASSWORD };
const DAY = 86400000;

const SUBMISSION_TEXT = [
  'I tested every boundary listed in the brief and included the table below. The trickiest part was the supplementary range.',
  'My solution is attached. I added comments explaining each step and tested it with the examples from class.',
  'Please see the attached file. I was not sure about the last part, so I explained my assumptions in the document.',
  'Attached. I used the approach from the lesson and checked the output against the expected values.'
];
const FEEDBACK = ['Excellent, well structured and fully tested.', 'Good work. Check your edge cases more carefully.', 'Solid attempt; the formatting needs attention.', 'Some parts are missing. Come to consultation hours if you are stuck.', 'Clear and correct. Nice use of functions.'];

/** Fills an empty store. Returns the demo accounts. */
export async function seed(store, { now = new Date(), hashRounds = 8 } = {}) {
  const at = (days, hour = 9) => {
    const d = new Date(now.getTime() + days * DAY);
    d.setUTCHours(hour, 0, 0, 0);
    return d.toISOString();
  };
  const rand = rng(20260308);
  const hash = await bcrypt.hash(PASSWORD, hashRounds);

  // People
  const staff = {};
  for (const s of STAFF) {
    staff[s.key] = await store.insert('users', {
      email: s.email, passwordHash: hash, role: s.role, title: s.title, firstName: s.firstName, lastName: s.lastName,
      department: s.department, bio: s.bio || null, studentNumber: null, active: true, createdAt: at(-120), lastLoginAt: at(-1, 7)
    });
  }
  const students = [];
  for (const [i, [first, last]] of STUDENT_NAMES.entries()) {
    const local = `${first}.${last}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z.]/g, '');
    const u = await store.insert('users', {
      email: `${local}@student.campuslearn.ac.za`, passwordHash: hash, role: 'student', title: null, firstName: first, lastName: last,
      studentNumber: `2026${String(1001 + i)}`, department: i % 3 === 0 ? 'Information Systems' : 'Computer Science', bio: null, active: i !== 23,
      createdAt: at(-60), lastLoginAt: i < 18 ? at(-Math.floor(rand() * 6), 8 + i % 10) : at(-25)
    });
    // How well each student does. Naledi (the demo student) is strong; two students are struggling.
    u.ability = i === 0 ? 0.86 : i === 7 || i === 15 ? 0.32 : 0.45 + rand() * 0.5;
    u.engagement = i === 7 || i === 15 ? 0.25 : 0.55 + rand() * 0.45;
    students.push(u);
  }
  const person = (ref) => (typeof ref === 'number' ? students[ref] : staff[ref]);

  const courseIds = {};
  for (const c of COURSES) {
    const course = await store.insert('courses', {
      code: c.code, title: c.title, summary: c.summary, description: c.description, department: c.department, credits: c.credits,
      level: c.level, term: c.term, capacity: c.capacity, startDate: at(-45), endDate: at(60), schedule: c.schedule, location: c.location,
      enrolmentOpen: c.status !== 'archived', lecturerId: c.lecturer ? staff[c.lecturer].id : null, status: c.status || 'published', createdAt: at(-90)
    });
    courseIds[c.code] = course.id;
    if (course.status !== 'published') continue;

    // Modules and lessons
    const modules = [];
    for (const [i, m] of c.modules.entries()) {
      modules.push(await store.insert('modules', { courseId: course.id, title: m.title, summary: m.summary, position: i + 1, published: true, unlockAt: at(m.unlockDays, 6) }));
    }
    const lessons = [];
    for (const l of LESSONS[c.code] || []) {
      const mod = modules[l.moduleIndex - 1];
      lessons.push(await store.insert('lessons', {
        courseId: course.id, moduleId: mod.id, title: l.title, kind: l.kind, content: l.content, videoUrl: null,
        durationMin: l.minutes, resources: l.resources, position: l.position, published: true
      }));
    }

    // Who takes the course
    const takers = students.filter((s, i) => {
      if (c.code === 'CS101') return i < 22;
      if (c.code === 'DB201') return i % 4 !== 3 || i === 0;
      if (c.code === 'DE301') return i < 12 && i !== 6;
      return i % 2 === 0;
    });
    for (const s of takers) await store.insert('enrolments', { courseId: course.id, userId: s.id, status: 'active', enrolledAt: at(-44 + Math.floor(rand() * 5)) });

    // Lesson progress: available lessons, in order, depending on engagement
    const nowIso = now.toISOString();
    const available = lessons.filter((l) => modules.find((m) => m.id === l.moduleId).unlockAt <= nowIso);
    for (const s of takers) {
      const n = Math.round(available.length * Math.min(1, s.engagement * (0.8 + rand() * 0.4)));
      for (const [k, l] of available.slice(0, n).entries()) {
        const unlock = modules.find((m) => m.id === l.moduleId).unlockAt;
        const t = Math.min(now.getTime() - 3600000, new Date(unlock).getTime() + (1 + k % 4 + rand() * 5) * DAY);
        await store.insert('lessonProgress', { lessonId: l.id, userId: s.id, courseId: course.id, completedAt: new Date(t).toISOString() });
      }
    }

    // Assignments and submissions
    for (const a of ASSIGNMENTS[c.code] || []) {
      const row = await store.insert('assignments', {
        courseId: course.id, moduleId: modules[a.module - 1]?.id || null, title: a.title, instructions: a.instructions, dueAt: at(a.due, 21),
        points: a.points, weight: a.weight, submissionType: a.submissionType, allowLate: true, latePenaltyPerDay: 10, published: true, createdAt: at(a.due - 14)
      });
      for (const s of takers) {
        if (s === students[0] && a.due > 0) continue; // leave open work on the demo student's to-do list
        const due = new Date(row.dueAt).getTime();
        const willSubmit = a.due < 0 ? rand() < 0.55 + s.engagement * 0.45 : rand() < (a.due < 7 ? 0.35 : 0.15) * s.engagement;
        if (!willSubmit) continue;
        const lateBy = a.due < 0 && rand() < 0.12 ? (1 + Math.floor(rand() * 2)) * DAY : 0;
        const submittedAt = new Date(Math.min(now.getTime() - 3600000, due - (lateBy ? -lateBy : (0.2 + rand() * 4) * DAY))).toISOString();
        const marked = a.due < -5 || (a.due < 0 && rand() < 0.5);
        const raw = Math.round(a.points * Math.min(1, Math.max(0.2, s.ability + (rand() - 0.5) * 0.25)));
        const penalty = latePenalty(row, submittedAt);
        await store.insert('submissions', {
          assignmentId: row.id, courseId: course.id, userId: s.id, attempt: 1,
          text: SUBMISSION_TEXT[Math.floor(rand() * SUBMISSION_TEXT.length)],
          files: [{ name: `${a.title.split(':')[0].replace(/\W+/g, '_').toLowerCase()}_${s.lastName.toLowerCase().replace(/\W/g, '')}.pdf`, size: 18, type: 'application/pdf', data: 'JVBERi0xLjQKJSBzYW1wbGU=' }],
          submittedAt, late: submittedAt > row.dueAt, status: marked ? 'graded' : 'submitted',
          rawScore: marked ? raw : null, score: marked ? Math.round(raw * (1 - penalty / 100) * 10) / 10 : null,
          feedback: marked ? FEEDBACK[Math.min(4, Math.floor((1 - s.ability) * 5))] : null,
          gradedAt: marked ? at(Math.min(-1, a.due + 4)) : null, gradedBy: marked ? course.lecturerId : null
        });
      }
    }

    // Quizzes, questions and attempts
    for (const q of QUIZZES[c.code] || []) {
      const quiz = await store.insert('quizzes', {
        courseId: course.id, moduleId: modules[q.module - 1]?.id || null, title: q.title, description: q.description, kind: q.kind,
        timeLimitMin: q.timeLimitMin, attemptsAllowed: q.attemptsAllowed, opensAt: at(q.opens, 8), closesAt: at(q.closes, 21),
        shuffleQuestions: q.shuffleQuestions, showAnswers: q.showAnswers, weight: q.weight, passMark: 50, published: true, createdAt: at(q.opens - 7)
      });
      const qs = [];
      for (const [i, item] of q.questions.entries()) {
        const answer = item.type === 'short' ? (Array.isArray(item.answer) ? item.answer : [item.answer]) : item.type === 'essay' ? null : item.answer;
        qs.push(await store.insert('questions', { quizId: quiz.id, position: i + 1, type: item.type, prompt: item.prompt, options: item.options || null, answer, points: item.points, explanation: item.explanation || null }));
      }
      if (q.opens > 0) continue;
      const maxScore = qs.reduce((t, x) => t + x.points, 0);
      for (const s of takers) {
        if (s === students[0] && q.closes > 0) continue; // still to do for the demo student
        const p = q.closes < 0 ? 0.6 + s.engagement * 0.4 : 0.25 * s.engagement;
        if (rand() > p) continue;
        const startedAt = new Date(Math.min(now.getTime() - 7200000, new Date(quiz.opensAt).getTime() + rand() * (Math.min(now.getTime(), new Date(quiz.closesAt).getTime()) - new Date(quiz.opensAt).getTime())));
        const minutes = Math.max(3, Math.round((q.timeLimitMin || 30) * (0.4 + rand() * 0.55)));
        const answers = {};
        for (const x of qs) {
          const right = rand() < s.ability;
          if (x.type === 'single') answers[x.id] = right ? x.answer : x.options.find((o) => o.id !== x.answer).id;
          else if (x.type === 'multiple') answers[x.id] = right ? x.answer : [x.answer[0], x.options.find((o) => !x.answer.includes(o.id))?.id].filter(Boolean);
          else if (x.type === 'truefalse') answers[x.id] = right ? x.answer : !x.answer;
          else if (x.type === 'short') answers[x.id] = right ? x.answer[0] : 'not sure';
          else if (x.type === 'numeric') answers[x.id] = String(right ? x.answer.value : x.answer.value + 1);
          else answers[x.id] = 'In my answer I explain the main idea with an example from the course, then discuss where it can go wrong and how to avoid it.';
        }
        const marks = {};
        let score = 0, needsMarking = false;
        for (const x of qs) {
          const m = markAnswer(x, answers[x.id]);
          if (m === null) {
            if (q.closes < -2 && rand() < 0.45) { marks[x.id] = Math.round(x.points * Math.min(1, s.ability + (rand() - 0.5) * 0.3)); score += marks[x.id]; }
            else needsMarking = true;
          } else { marks[x.id] = m; score += m; }
        }
        await store.insert('attempts', {
          quizId: quiz.id, userId: s.id, courseId: course.id, startedAt: startedAt.toISOString(),
          deadlineAt: new Date(startedAt.getTime() + (q.timeLimitMin || 60) * 60000).toISOString(),
          submittedAt: new Date(startedAt.getTime() + minutes * 60000).toISOString(), answers, questionOrder: qs.map((x) => x.id),
          score, maxScore, marks, needsMarking
        });
      }
    }
  }

  // Announcements and discussions
  for (const a of ANNOUNCEMENTS) {
    await store.insert('announcements', { courseId: a.course ? courseIds[a.course] : null, authorId: staff[a.author].id, title: a.title, body: a.body, pinned: a.pinned, createdAt: at(a.days, 10) });
  }
  for (const t of THREADS) {
    const last = t.replies.length ? t.replies[t.replies.length - 1].days : t.days;
    const thread = await store.insert('threads', { courseId: courseIds[t.course], authorId: person(t.author).id, title: t.title, body: t.body, pinned: false, locked: false, createdAt: at(t.days, 11), lastActivityAt: at(last, 15) });
    for (const r of t.replies) {
      await store.insert('posts', { threadId: thread.id, authorId: person(r.author).id, body: r.body, createdAt: at(r.days, 15), editedAt: null, isAnswer: !!r.answer });
    }
  }
  await store.insert('auditLog', { userId: staff.admin.id, action: 'seed', entity: 'system', entityId: null, detail: 'Sample university created', at: now.toISOString() });

  return {
    password: PASSWORD,
    accounts: [
      { role: 'student', name: 'Naledi Khumalo', email: students[0].email },
      { role: 'lecturer', name: 'Dr Thabo Nkosi', email: staff.nkosi.email },
      { role: 'lecturer', name: 'Prof Sarah Naidoo', email: staff.naidoo.email },
      { role: 'admin', name: 'Zanele Dube', email: staff.admin.email }
    ]
  };
}

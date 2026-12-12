import { bad, conflict, forbidden, notFound } from '../errors.js';
import * as v from '../validate.js';
import { rng, shuffle } from '../rng.js';

const TYPES = ['single', 'multiple', 'truefalse', 'short', 'numeric', 'essay'];
const GRACE_MS = 30 * 1000; // network slack after the timer runs out
const norm = (s) => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

/** Marks one answer. Returns points earned, or null when a person has to mark it (essays). */
export function markAnswer(q, given) {
  if (given === undefined || given === null || given === '') return q.type === 'essay' ? null : 0;
  switch (q.type) {
    case 'single': return given === q.answer ? q.points : 0;
    case 'truefalse': return v.bool(given) === v.bool(q.answer) ? q.points : 0;
    case 'multiple': {
      const right = new Set(q.answer || []);
      const picked = new Set(Array.isArray(given) ? given : []);
      let hits = 0, wrong = 0;
      picked.forEach((p) => (right.has(p) ? hits++ : wrong++));
      // Partial credit, but a wrong tick cancels a right one.
      return Math.max(0, Math.round(((hits - wrong) / Math.max(1, right.size)) * q.points * 100) / 100);
    }
    case 'short': return (q.answer || []).some((a) => norm(a) === norm(given)) ? q.points : 0;
    case 'numeric': {
      const n = Number(String(given).replace(',', '.'));
      return Number.isFinite(n) && Math.abs(n - q.answer.value) <= (q.answer.tolerance || 0) ? q.points : 0;
    }
    case 'essay': return null;
    default: return 0;
  }
}

function cleanQuestion(q, i) {
  const n = `Question ${i + 1}`;
  const type = v.oneOf(q.type, `${n} type`, TYPES);
  const out = {
    type, prompt: v.text(q.prompt, `${n} text`, { max: 4000 }),
    points: v.num(q.points ?? 1, `${n} points`, { min: 0.5, max: 100 }),
    explanation: v.text(q.explanation, `${n} explanation`, { max: 2000, optional: true }), options: null, answer: null
  };
  if (type === 'single' || type === 'multiple') {
    const opts = (q.options || []).map((o, j) => ({ id: String(o.id || `o${j + 1}`), text: v.text(o.text, `${n} option ${j + 1}`, { max: 500 }) }));
    if (opts.length < 2) throw bad(`${n} needs at least two options.`);
    const ids = opts.map((o) => o.id);
    if (new Set(ids).size !== ids.length) throw bad(`${n} has duplicate option ids.`);
    out.options = opts;
    if (type === 'single') {
      if (!ids.includes(q.answer)) throw bad(`${n}: choose the correct option.`);
      out.answer = q.answer;
    } else {
      const ans = (q.answer || []).filter((a) => ids.includes(a));
      if (!ans.length) throw bad(`${n}: tick at least one correct option.`);
      out.answer = ans;
    }
  } else if (type === 'truefalse') out.answer = v.bool(q.answer);
  else if (type === 'short') {
    const acc = (Array.isArray(q.answer) ? q.answer : String(q.answer || '').split('|')).map((s) => String(s).trim()).filter(Boolean);
    if (!acc.length) throw bad(`${n}: give at least one accepted answer.`);
    out.answer = acc;
  } else if (type === 'numeric') {
    out.answer = { value: v.num(q.answer?.value, `${n} correct value`), tolerance: v.num(q.answer?.tolerance ?? 0, `${n} tolerance`, { min: 0 }) };
  }
  return out;
}

const forStudent = (q) => ({ id: q.id, type: q.type, prompt: q.prompt, points: q.points, options: q.options });

export const quizzes = {
  async listQuizzes(actor, { courseId }) {
    const { course, manages } = await this.courseAccess(actor, courseId, 'view');
    const list = (await this.store.all('quizzes', { courseId: course.id })).filter((q) => manages || q.published);
    const attempts = await this.store.all('attempts', { courseId: course.id });
    const out = [];
    for (const q of list.sort((a, b) => (a.closesAt || a.opensAt || '').localeCompare(b.closesAt || b.opensAt || ''))) {
      const questions = await this.store.count('questions', { quizId: q.id });
      const mine = attempts.filter((a) => a.quizId === q.id && (manages || a.userId === actor.id));
      const row = { ...q, questions, ...this.windowState(q) };
      if (manages) {
        const done = mine.filter((a) => a.submittedAt);
        row.attempts = done.length;
        row.toMark = done.filter((a) => a.needsMarking).length;
        row.average = done.length ? Math.round((done.reduce((s, a) => s + a.score / (a.maxScore || 1), 0) / done.length) * 1000) / 10 : null;
      } else {
        const done = mine.filter((a) => a.submittedAt);
        row.attemptsUsed = mine.length;
        row.best = done.length ? Math.max(...done.map((a) => Math.round((a.score / (a.maxScore || 1)) * 1000) / 10)) : null;
        row.inProgress = mine.find((a) => !a.submittedAt && a.deadlineAt > this.now())?.id || null;
      }
      out.push(row);
    }
    return out;
  },

  windowState(q) {
    const now = this.now();
    if (q.opensAt && now < q.opensAt) return { state: 'upcoming' };
    if (q.closesAt && now > q.closesAt) return { state: 'closed' };
    return { state: 'open' };
  },

  /** Quiz with its questions. Lecturers see answers; students only see the overview. */
  async getQuiz(actor, { id }) {
    const q = await this.store.get('quizzes', id);
    if (!q) throw notFound('Quiz not found.');
    const { manages } = await this.courseAccess(actor, q.courseId, 'view');
    if (!manages && !q.published) throw notFound('Quiz not found.');
    const questions = (await this.store.all('questions', { quizId: q.id })).sort((a, b) => a.position - b.position);
    const base = { ...q, ...this.windowState(q), manages, questionCount: questions.length, totalPoints: questions.reduce((s, x) => s + x.points, 0) };
    if (manages) return { ...base, questions };
    const attempts = (await this.store.all('attempts', { quizId: q.id, userId: actor.id })).sort((a, b) => a.id - b.id);
    return { ...base, attempts: attempts.map((a) => ({ id: a.id, startedAt: a.startedAt, submittedAt: a.submittedAt, score: a.score, maxScore: a.maxScore, needsMarking: a.needsMarking, deadlineAt: a.deadlineAt })) };
  },

  /** Saves a quiz or test with all its questions in one go. */
  async saveQuiz(actor, { courseId, id, questions = [], ...body }) {
    const { course } = await this.courseAccess(actor, courseId, 'manage');
    const f = {
      title: v.text(body.title, 'Title', { max: 160 }),
      description: v.text(body.description, 'Instructions', { max: 5000, optional: true }),
      kind: v.oneOf(body.kind || 'quiz', 'Kind', ['quiz', 'test', 'exam']),
      moduleId: v.int(body.moduleId, 'Module', { optional: true }),
      timeLimitMin: v.int(body.timeLimitMin, 'Time limit', { min: 1, max: 600, optional: true }),
      attemptsAllowed: v.int(body.attemptsAllowed ?? 1, 'Attempts', { min: 1, max: 20 }),
      opensAt: v.date(body.opensAt, 'Opens', { optional: true }),
      closesAt: v.date(body.closesAt, 'Closes', { optional: true }),
      shuffleQuestions: v.bool(body.shuffleQuestions),
      showAnswers: v.oneOf(body.showAnswers || 'after_close', 'Show answers', ['immediately', 'after_close', 'never']),
      weight: v.num(body.weight ?? 10, 'Weight', { min: 0, max: 100 }),
      passMark: v.int(body.passMark ?? 50, 'Pass mark', { min: 0, max: 100 }),
      published: v.bool(body.published)
    };
    if (f.opensAt && f.closesAt && f.closesAt <= f.opensAt) throw bad('The closing time must be after the opening time.');
    const clean = questions.map(cleanQuestion);
    if (f.published && !clean.length) throw bad('Add at least one question before publishing.');
    return this.store.transaction(async (s) => {
      let quiz;
      if (id) {
        quiz = await s.get('quizzes', id);
        if (!quiz || quiz.courseId !== course.id) throw notFound('Quiz not found.');
        if ((await s.count('attempts', { quizId: quiz.id })) > 0) {
          // Questions cannot change under students who have already answered them.
          const existing = (await s.all('questions', { quizId: quiz.id })).sort((a, b) => a.position - b.position);
          const same = existing.length === clean.length && existing.every((e, i) => e.prompt === clean[i].prompt && e.type === clean[i].type && JSON.stringify(e.answer) === JSON.stringify(clean[i].answer) && e.points === clean[i].points);
          if (!same) throw conflict('Students have already attempted this. You can change its settings and dates, but not its questions.');
          return s.update('quizzes', quiz.id, f);
        }
        quiz = await s.update('quizzes', quiz.id, f);
        await s.remove('questions', { quizId: quiz.id });
      } else {
        quiz = await s.insert('quizzes', { ...f, courseId: course.id, createdAt: this.now() });
      }
      for (const [i, q] of clean.entries()) await s.insert('questions', { ...q, quizId: quiz.id, position: i + 1 });
      return quiz;
    });
  },

  async deleteQuiz(actor, { id }) {
    const q = await this.store.get('quizzes', id);
    if (!q) throw notFound('Quiz not found.');
    await this.courseAccess(actor, q.courseId, 'manage');
    if (await this.store.count('attempts', { quizId: q.id })) throw conflict('Students have already attempted this. Unpublish it instead.');
    await this.store.remove('questions', { quizId: q.id });
    await this.store.remove('quizzes', { id: q.id });
    return { ok: true };
  },

  /** Starts (or resumes) an attempt. The timer runs on the server. */
  async startAttempt(actor, { quizId }) {
    this.requireRole(actor, 'student');
    const quiz = await this.store.get('quizzes', quizId);
    if (!quiz || !quiz.published) throw notFound('Quiz not found.');
    await this.courseAccess(actor, quiz.courseId, 'view');
    const state = this.windowState(quiz).state;
    if (state === 'upcoming') throw forbidden('This has not opened yet.');
    if (state === 'closed') throw forbidden('This has closed.');
    return this.store.transaction(async (s) => {
      const mine = await s.all('attempts', { quizId: quiz.id, userId: actor.id });
      const open = mine.find((a) => !a.submittedAt);
      if (open && open.deadlineAt > this.now()) return { id: open.id };
      if (open) await this.finish(s, open, open.answers || {}); // ran out of time earlier
      if (mine.length >= quiz.attemptsAllowed) throw forbidden(`You have used all ${quiz.attemptsAllowed} attempt${quiz.attemptsAllowed > 1 ? 's' : ''}.`);
      const questions = (await s.all('questions', { quizId: quiz.id })).sort((a, b) => a.position - b.position);
      const order = quiz.shuffleQuestions ? shuffle(questions.map((q) => q.id), rng(actor.id * 7919 + mine.length * 104729 + quiz.id)) : questions.map((q) => q.id);
      const start = this.clock();
      let deadline = quiz.timeLimitMin ? new Date(start.getTime() + quiz.timeLimitMin * 60000) : null;
      if (quiz.closesAt && (!deadline || new Date(quiz.closesAt) < deadline)) deadline = new Date(quiz.closesAt);
      const a = await s.insert('attempts', {
        quizId: quiz.id, userId: actor.id, courseId: quiz.courseId, startedAt: start.toISOString(),
        deadlineAt: (deadline || new Date(start.getTime() + 7 * 86400000)).toISOString(),
        submittedAt: null, answers: {}, questionOrder: order, score: null, maxScore: questions.reduce((t, q) => t + q.points, 0), marks: {}, needsMarking: false
      });
      return { id: a.id };
    });
  },

  async getAttempt(actor, { id }) {
    this.requireUser(actor);
    let a = await this.store.get('attempts', id);
    if (!a) throw notFound('Attempt not found.');
    const quiz = await this.store.get('quizzes', a.quizId);
    if (a.userId !== actor.id) await this.courseAccess(actor, quiz.courseId, 'manage');
    if (!a.submittedAt && this.clock().getTime() > new Date(a.deadlineAt).getTime() + GRACE_MS) a = await this.finish(this.store, a, a.answers || {});
    const qs = await this.store.all('questions', { quizId: quiz.id });
    const byId = new Map(qs.map((q) => [q.id, q]));
    const ordered = a.questionOrder.map((qid) => byId.get(qid)).filter(Boolean);
    const isOwner = a.userId === actor.id;
    const reveal = !isOwner || (a.submittedAt && (quiz.showAnswers === 'immediately' || (quiz.showAnswers === 'after_close' && quiz.closesAt && this.now() > quiz.closesAt)));
    return {
      id: a.id, quiz: { id: quiz.id, title: quiz.title, kind: quiz.kind, timeLimitMin: quiz.timeLimitMin, passMark: quiz.passMark, showAnswers: quiz.showAnswers, closesAt: quiz.closesAt, courseId: quiz.courseId },
      startedAt: a.startedAt, deadlineAt: a.deadlineAt, submittedAt: a.submittedAt, serverNow: this.now(),
      answers: a.answers || {}, score: a.submittedAt ? a.score : null, maxScore: a.maxScore, needsMarking: a.needsMarking,
      marks: a.submittedAt ? a.marks : {}, reveal: !!reveal,
      student: isOwner ? null : (await this.usersById([a.userId])).get(a.userId),
      questions: ordered.map((q) => (reveal ? { ...q } : forStudent(q)))
    };
  },

  /** Autosave while answering. Ignored once time is up. */
  async saveAnswers(actor, { id, answers }) {
    const a = await this.store.get('attempts', id);
    if (!a || a.userId !== actor?.id) throw notFound('Attempt not found.');
    if (a.submittedAt) throw conflict('This attempt has already been submitted.');
    if (this.clock().getTime() > new Date(a.deadlineAt).getTime() + GRACE_MS) throw forbidden('Time is up.');
    await this.store.update('attempts', a.id, { answers: { ...(a.answers || {}), ...(answers || {}) } });
    return { ok: true, savedAt: this.now() };
  },

  async submitAttempt(actor, { id, answers }) {
    const a = await this.store.get('attempts', id);
    if (!a || a.userId !== actor?.id) throw notFound('Attempt not found.');
    if (a.submittedAt) return this.getAttempt(actor, { id });
    // After the deadline only what was saved in time counts.
    const late = this.clock().getTime() > new Date(a.deadlineAt).getTime() + GRACE_MS;
    const final = late ? a.answers || {} : { ...(a.answers || {}), ...(answers || {}) };
    await this.store.transaction((s) => this.finish(s, a, final));
    return this.getAttempt(actor, { id });
  },

  async finish(s, a, answers) {
    const qs = await s.all('questions', { quizId: a.quizId });
    const marks = {};
    let score = 0, needsMarking = false;
    for (const q of qs) {
      const m = markAnswer(q, answers[q.id]);
      if (m === null) needsMarking = true;
      else { marks[q.id] = m; score += m; }
    }
    return s.update('attempts', a.id, { answers, marks, score: Math.round(score * 100) / 100, needsMarking, submittedAt: this.now() });
  },

  /** The lecturer marks essays or overrides an automatic mark. */
  async markAttempt(actor, { id, marks }) {
    const a = await this.store.get('attempts', id);
    if (!a) throw notFound('Attempt not found.');
    const quiz = await this.store.get('quizzes', a.quizId);
    await this.courseAccess(actor, quiz.courseId, 'manage');
    if (!a.submittedAt) throw bad('This attempt has not been submitted yet.');
    const qs = await this.store.all('questions', { quizId: quiz.id });
    const merged = { ...(a.marks || {}) };
    for (const [qid, m] of Object.entries(marks || {})) {
      const q = qs.find((x) => String(x.id) === String(qid));
      if (!q) continue;
      merged[q.id] = v.num(m, `Mark for question ${q.position}`, { min: 0, max: q.points });
    }
    const needsMarking = qs.some((q) => merged[q.id] === undefined);
    const score = Math.round(Object.values(merged).reduce((t, m) => t + m, 0) * 100) / 100;
    await this.audit(actor, 'mark-attempt', 'attempt', a.id, `${score}/${a.maxScore}`);
    return this.store.update('attempts', a.id, { marks: merged, score, needsMarking });
  },

  /** Results for the lecturer: every attempt plus how each question went. */
  async quizResults(actor, { quizId }) {
    const quiz = await this.store.get('quizzes', quizId);
    if (!quiz) throw notFound('Quiz not found.');
    await this.courseAccess(actor, quiz.courseId, 'manage');
    const qs = (await this.store.all('questions', { quizId: quiz.id })).sort((a, b) => a.position - b.position);
    const attempts = (await this.store.all('attempts', { quizId: quiz.id })).filter((a) => a.submittedAt);
    const users = await this.usersById(attempts.map((a) => a.userId));
    const items = qs.map((q) => {
      const marked = attempts.filter((a) => a.marks && a.marks[q.id] !== undefined);
      const avg = marked.length ? marked.reduce((t, a) => t + a.marks[q.id], 0) / marked.length / q.points : null;
      return { id: q.id, position: q.position, prompt: q.prompt, type: q.type, points: q.points, answered: marked.length, correctRate: avg === null ? null : Math.round(avg * 1000) / 10 };
    });
    const pct = attempts.map((a) => (a.score / (a.maxScore || 1)) * 100);
    return {
      quiz, items,
      summary: {
        attempts: attempts.length,
        average: pct.length ? Math.round((pct.reduce((t, x) => t + x, 0) / pct.length) * 10) / 10 : null,
        highest: pct.length ? Math.round(Math.max(...pct) * 10) / 10 : null,
        passRate: pct.length ? Math.round((pct.filter((x) => x >= quiz.passMark).length / pct.length) * 1000) / 10 : null,
        toMark: attempts.filter((a) => a.needsMarking).length
      },
      attempts: attempts.sort((a, b) => b.id - a.id).map((a) => ({
        id: a.id, student: users.get(a.userId), submittedAt: a.submittedAt, score: a.score, maxScore: a.maxScore, needsMarking: a.needsMarking,
        minutes: Math.round((new Date(a.submittedAt) - new Date(a.startedAt)) / 60000)
      }))
    };
  }
};

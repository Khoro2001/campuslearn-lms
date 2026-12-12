// Walks through the main journeys against a running API (CI runs it against SQL Server).
const base = (process.argv[2] || 'http://localhost:4000') + '/api';
let failures = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : '  -> ' + String(detail).slice(0, 300)}`); if (!ok) failures++; };
async function call(method, path, token, body) {
  const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let json; try { json = JSON.parse(text); } catch { json = text; }
  return { status: r.status, body: json };
}
const login = async (email) => (await call('POST', '/auth/login', null, { email, password: 'Demo1234' })).body.token;

const student = await login('naledi.khumalo@student.campuslearn.ac.za');
const lecturer = await login('thabo.nkosi@campuslearn.ac.za');
const admin = await login('admin@campuslearn.ac.za');
check('three roles sign in', student && lecturer && admin);

const dash = await call('GET', '/dashboard/student', student);
check('student dashboard', dash.status === 200 && dash.body.courses.length === 4, JSON.stringify(dash.body));
const cs = dash.body.courses.find((c) => c.code === 'CS101');
const course = await call('GET', `/courses/${cs.id}`, student);
check('course with modules and locked module', course.body.modules.length === 4 && course.body.lockedModules.length === 1);
const lesson = course.body.modules[1].lessons[0];
const done = await call('PUT', `/lessons/${lesson.id}/done`, student, { done: true });
check('mark a lesson done', done.status === 200 && done.body.ok);

const quizzes = await call('GET', `/courses/${cs.id}/quizzes`, student);
const open = quizzes.body.find((q) => q.state === 'open');
const start = await call('POST', `/quizzes/${open.id}/attempts`, student);
const attempt = await call('GET', `/attempts/${start.body.id}`, student);
check('start a quiz attempt, answers hidden', attempt.body.questions.length > 0 && attempt.body.questions.every((q) => q.answer === undefined));
const answers = Object.fromEntries(attempt.body.questions.map((q) => [q.id, q.type === 'single' ? q.options[0].id : q.type === 'truefalse' ? true : q.type === 'multiple' ? [q.options[0].id] : '1']));
const submitted = await call('POST', `/attempts/${start.body.id}/submit`, student, { answers });
check('submit and auto-mark', submitted.status === 201 && typeof submitted.body.score === 'number', JSON.stringify(submitted.body).slice(0, 200));

const assignments = await call('GET', `/courses/${cs.id}/assignments`, student);
const openA = assignments.body.find((a) => !a.submission && new Date(a.dueAt) > new Date());
const sub = await call('POST', `/assignments/${openA.id}/submit`, student, { files: [{ name: 'marks.py', type: 'text/x-python', data: Buffer.from('print(1)').toString('base64') }] });
check('submit an assignment with a file', sub.status === 201, JSON.stringify(sub.body));

const list = await call('GET', `/assignments/${openA.id}/submissions`, lecturer);
const mine = list.body.rows.find((r) => r.submission && r.submission.id === sub.body.id);
check('lecturer sees the submission', !!mine);
const graded = await call('PUT', `/submissions/${sub.body.id}/grade`, lecturer, { score: 27, feedback: 'Well tested.' });
check('lecturer marks it', graded.status === 200 && Number(graded.body.score) === 27, JSON.stringify(graded.body));
const grades = await call('GET', `/courses/${cs.id}/grades`, student);
check('student sees the mark in their grades', grades.body.items.some((i) => i.title.startsWith('Lab 3') && i.pct === 90), JSON.stringify(grades.body.items));

const quiz = await call('POST', `/courses/${cs.id}/quizzes`, lecturer, { title: 'CI test', kind: 'test', timeLimitMin: 10, published: true, questions: [{ type: 'short', prompt: 'Keyword?', answer: 'def', points: 2 }] });
check('lecturer sets a test', quiz.status === 201, JSON.stringify(quiz.body));
const ins = await call('GET', `/courses/${cs.id}/insights`, lecturer);
check('course insights with at-risk students', ins.status === 200 && ins.body.students.some((s) => s.atRisk));

const users = await call('POST', '/admin/users/import', admin, { csv: 'email,first_name,last_name,role\nci.user@campuslearn.ac.za,Ci,User,lecturer\n' });
check('admin imports a user', users.body.created === 1, JSON.stringify(users.body));
const stats = await call('GET', '/admin/stats', admin);
check('admin statistics', stats.body.users.students === 24);
const forbidden = await call('GET', '/admin/stats', student);
check('students cannot open admin pages', forbidden.status === 403);

console.log(failures ? `\n${failures} failed` : '\nAll end-to-end checks passed');
process.exit(failures ? 1 : 0);

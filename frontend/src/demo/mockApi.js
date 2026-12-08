// Browser-only stand-in for the two services, used by the GitHub Pages demo.
// It follows the same rules as the real API and keeps its data in localStorage.
import seed from './seed.json';

const STORE_KEY = 'campuslearn-demo-v2';
const DEMO_PASSWORD = 'password';

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (saved) return saved;
  } catch (e) { /* fall through to a fresh copy */ }
  const db = JSON.parse(JSON.stringify(seed));
  db.Users.forEach((u) => { u.IsActive = 1; u.CreatedAt = '2026-01-05'; });
  db.Courses.forEach((c) => { c.IsActive = 1; });
  db.Topics.forEach((t) => { t.IsActive = 1; });
  db.Enrollments.forEach((e) => { e.EnrollmentDate = '2026-01-12'; });
  db.passwords = {};
  return db;
}
let db = load();
const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(db));
export const resetDemo = () => { localStorage.removeItem(STORE_KEY); db = load(); };

const wait = (v) => new Promise((r) => setTimeout(() => r(v), 120));
const fail = (msg) => new Promise((_, rej) => setTimeout(() => rej(new Error(msg)), 120));
const nextId = (rows) => Math.max(0, ...rows.map((r) => r.Id)) + 1;

const userOut = (u) => ({
  id: u.Id, email: u.Email, role: u.Role, firstName: u.FirstName, lastName: u.LastName,
  studentId: u.StudentId || null, department: u.Department || null, bio: u.Bio || null, createdAt: u.CreatedAt
});

function courseOut(c) {
  const l = db.Users.find((u) => u.Id === c.LecturerId);
  return {
    id: c.Id, title: c.Title, description: c.Description, courseCode: c.CourseCode, department: c.Department,
    credits: c.Credits, level: c.Level, maxStudents: c.MaxStudents, startDate: c.StartDate, endDate: c.EndDate,
    schedule: c.Schedule, location: c.Location, syllabus: c.Syllabus, lecturerId: c.LecturerId,
    lecturerName: l ? `${l.FirstName} ${l.LastName}` : null,
    enrolledCount: db.Enrollments.filter((e) => e.CourseId === c.Id && e.Status === 'Active').length,
    topicCount: db.Topics.filter((t) => t.CourseId === c.Id && t.IsActive).length
  };
}

function me() {
  const id = Number(localStorage.getItem('campuslearn-token'));
  const u = db.Users.find((x) => x.Id === id && x.IsActive);
  if (!u) throw new Error('Please sign in again');
  return u;
}
function need(...roles) {
  const u = me();
  if (!roles.includes(u.Role)) throw new Error('Insufficient permissions');
  return u;
}
function owned(id) {
  const u = need('Lecturer', 'Admin');
  const c = db.Courses.find((x) => x.Id === Number(id) && x.IsActive);
  if (!c) throw new Error('Course not found');
  if (u.Role !== 'Admin' && c.LecturerId !== u.Id) throw new Error('You can only manage your own courses');
  return c;
}
const safe = (fn) => (...args) => { try { const v = fn(...args); save(); return wait(v); } catch (e) { return fail(e.message); } };

export const demoApi = {
  login: safe(({ email, password }) => {
    const u = db.Users.find((x) => x.Email === String(email).toLowerCase() && x.IsActive);
    const ok = u && (db.passwords[u.Id] ? db.passwords[u.Id] === password : password === DEMO_PASSWORD);
    if (!ok) throw new Error('Incorrect email or password');
    return { token: String(u.Id), user: userOut(u) };
  }),
  register: safe((b) => {
    const email = String(b.email || '').toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('"email" must be a valid email');
    if (!b.password || b.password.length < 8) throw new Error('"password" length must be at least 8 characters long');
    if (!b.firstName || !b.lastName) throw new Error('First and last name are required');
    if (db.Users.some((u) => u.Email === email)) throw new Error('An account with this email already exists');
    const u = { Id: nextId(db.Users), Email: email, Role: 'Student', FirstName: b.firstName, LastName: b.lastName,
      StudentId: b.studentId || null, Department: b.department || null, IsActive: 1, CreatedAt: new Date().toISOString() };
    db.Users.push(u);
    db.passwords[u.Id] = b.password;
    return { token: String(u.Id), user: userOut(u) };
  }),
  profile: safe(() => userOut(me())),
  users: safe(() => {
    need('Admin');
    const order = { Admin: 0, Lecturer: 1, Student: 2 };
    return db.Users.filter((u) => u.IsActive)
      .sort((a, b) => order[a.Role] - order[b.Role] || a.LastName.localeCompare(b.LastName))
      .map((u) => ({
        ...userOut(u),
        coursesTaught: db.Courses.filter((c) => c.LecturerId === u.Id && c.IsActive).length,
        activeEnrolments: db.Enrollments.filter((e) => e.StudentId === u.Id && e.Status === 'Active').length
      }));
  }),
  createUser: safe((b) => {
    need('Admin');
    const email = String(b.email || '').toLowerCase();
    if (db.Users.some((u) => u.Email === email)) throw new Error('An account with this email already exists');
    if (!b.password || b.password.length < 8) throw new Error('"password" length must be at least 8 characters long');
    const u = { Id: nextId(db.Users), Email: email, Role: b.role, FirstName: b.firstName, LastName: b.lastName,
      Department: b.department || null, IsActive: 1, CreatedAt: new Date().toISOString() };
    db.Users.push(u);
    db.passwords[u.Id] = b.password;
    return { id: u.Id };
  }),
  courses: safe(() => db.Courses.filter((c) => c.IsActive).map(courseOut).sort((a, b) => a.courseCode.localeCompare(b.courseCode))),
  course: safe((id) => {
    const c = db.Courses.find((x) => x.Id === Number(id) && x.IsActive);
    if (!c) throw new Error('Course not found');
    const topics = db.Topics.filter((t) => t.CourseId === c.Id && t.IsActive && t.IsPublished)
      .sort((a, b) => a.OrderIndex - b.OrderIndex || a.Id - b.Id)
      .map((t) => ({ id: t.Id, title: t.Title, content: t.Content, topicType: t.TopicType, orderIndex: t.OrderIndex, dueDate: t.DueDate || null, totalPoints: t.TotalPoints || null }));
    return { ...courseOut(c), topics };
  }),
  mine: safe(() => {
    const u = me();
    if (u.Role === 'Student') {
      return db.Enrollments.filter((e) => e.StudentId === u.Id && ['Active', 'Completed'].includes(e.Status))
        .map((e) => ({ e, c: db.Courses.find((c) => c.Id === e.CourseId && c.IsActive) }))
        .filter((x) => x.c)
        .map(({ e, c }) => ({ ...courseOut(c), enrolmentStatus: e.Status, enrolledOn: e.EnrollmentDate, attendance: e.Attendance ?? null, finalGrade: e.FinalGrade ?? null, letterGrade: e.LetterGrade ?? null }))
        .sort((a, b) => a.courseCode.localeCompare(b.courseCode));
    }
    return db.Courses.filter((c) => c.IsActive && c.LecturerId === u.Id).map(courseOut);
  }),
  stats: safe(() => {
    need('Admin');
    const active = db.Enrollments.filter((e) => e.Status === 'Active');
    const courses = db.Courses.filter((c) => c.IsActive);
    const att = active.filter((e) => e.Attendance != null);
    const depts = {};
    courses.forEach((c) => {
      const d = (depts[c.Department] ||= { department: c.Department, courses: 0, enrolments: 0 });
      d.courses++;
      d.enrolments += active.filter((e) => e.CourseId === c.Id).length;
    });
    return {
      courses: courses.length,
      students: db.Users.filter((u) => u.IsActive && u.Role === 'Student').length,
      lecturers: db.Users.filter((u) => u.IsActive && u.Role === 'Lecturer').length,
      activeEnrolments: active.length,
      topics: db.Topics.filter((t) => t.IsActive).length,
      avgAttendance: att.length ? Math.round((att.reduce((s, e) => s + e.Attendance, 0) / att.length) * 10) / 10 : null,
      byDepartment: Object.values(depts).sort((a, b) => b.enrolments - a.enrolments)
    };
  }),
  createCourse: safe((b) => {
    const u = need('Lecturer', 'Admin');
    if (!b.title || b.title.length < 3) throw new Error('"title" length must be at least 3 characters long');
    if (!b.courseCode || b.courseCode.length < 3) throw new Error('"courseCode" length must be at least 3 characters long');
    if (!b.department) throw new Error('"department" is required');
    if (!b.startDate || !b.endDate) throw new Error('Start and end dates are required');
    if (b.endDate < b.startDate) throw new Error('The end date must be after the start date');
    const code = b.courseCode.toUpperCase();
    if (db.Courses.some((c) => c.CourseCode === code)) throw new Error('That course code is already in use');
    const c = { Id: nextId(db.Courses), Title: b.title, Description: b.description || null, CourseCode: code, LecturerId: u.Id,
      Department: b.department, Credits: Number(b.credits) || 3, Level: b.level || 'Undergraduate',
      MaxStudents: b.maxStudents ? Number(b.maxStudents) : null, StartDate: b.startDate, EndDate: b.endDate,
      Schedule: b.schedule || null, Location: b.location || null, Syllabus: b.syllabus || null, IsActive: 1 };
    db.Courses.push(c);
    return courseOut(c);
  }),
  archiveCourse: safe((id) => { owned(id).IsActive = 0; return { message: 'Course archived' }; }),
  enroll: safe((id) => {
    const u = need('Student');
    const c = db.Courses.find((x) => x.Id === Number(id) && x.IsActive);
    if (!c) throw new Error('Course not found');
    const row = db.Enrollments.find((e) => e.CourseId === c.Id && e.StudentId === u.Id);
    if (row && row.Status === 'Active') throw new Error('You are already enrolled in this course');
    if (c.MaxStudents && courseOut(c).enrolledCount >= c.MaxStudents) throw new Error('This course is full');
    if (row) { row.Status = 'Active'; row.EnrollmentDate = new Date().toISOString(); }
    else db.Enrollments.push({ Id: nextId(db.Enrollments), StudentId: u.Id, CourseId: c.Id, Status: 'Active', EnrollmentDate: new Date().toISOString() });
    return { message: `Enrolled in ${c.CourseCode}` };
  }),
  drop: safe((id) => {
    const u = need('Student');
    const row = db.Enrollments.find((e) => e.CourseId === Number(id) && e.StudentId === u.Id && e.Status === 'Active');
    if (!row) throw new Error('You are not enrolled in this course');
    row.Status = 'Dropped';
    return { message: 'Course dropped' };
  }),
  students: safe((id) => {
    const c = owned(id);
    return db.Enrollments.filter((e) => e.CourseId === c.Id && e.Status === 'Active')
      .map((e) => ({ e, s: db.Users.find((u) => u.Id === e.StudentId) }))
      .map(({ e, s }) => ({ id: s.Id, firstName: s.FirstName, lastName: s.LastName, email: s.Email, studentNumber: s.StudentId,
        enrolledOn: e.EnrollmentDate, attendance: e.Attendance ?? null, finalGrade: e.FinalGrade ?? null, letterGrade: e.LetterGrade ?? null }))
      .sort((a, b) => a.lastName.localeCompare(b.lastName));
  }),
  addTopic: safe((id, b) => {
    const c = owned(id);
    if (!b.title || b.title.length < 3) throw new Error('"title" length must be at least 3 characters long');
    const order = Math.max(0, ...db.Topics.filter((t) => t.CourseId === c.Id).map((t) => t.OrderIndex)) + 1;
    const t = { Id: nextId(db.Topics), CourseId: c.Id, Title: b.title, Content: b.content || null, TopicType: b.topicType || 'Lesson',
      OrderIndex: order, IsPublished: 1, IsActive: 1, DueDate: b.dueDate || null, TotalPoints: b.totalPoints ? Number(b.totalPoints) : null };
    db.Topics.push(t);
    return { id: t.Id };
  })
};

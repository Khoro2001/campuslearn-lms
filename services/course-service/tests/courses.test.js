// Route tests with a fake SQL pool, so they run without SQL Server.
process.env.JWT_SECRET = 'test-secret';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const jwt = require('jsonwebtoken');
const { setPool } = require('../config/database');
const app = require('../app');

const courses = [
  { id: 1, courseCode: 'CS101', title: 'Intro to Programming', lecturerId: 2, maxStudents: 2, enrolledCount: 1 },
  { id: 2, courseCode: 'CS201', title: 'Data Structures', lecturerId: 3, maxStudents: null, enrolledCount: 0 }
];
const enrolments = [{ id: 1, courseId: 1, studentId: 6, status: 'Active' }];
const log = [];

function fakePool() {
  return {
    request() {
      const p = {};
      return {
        input(k, v) { p[k] = v; return this; },
        async query(sql) {
          log.push(sql);
          if (/WHERE c\.Id = @id/.test(sql)) return { recordset: courses.filter((c) => c.id === Number(p.id)) };
          if (/FROM Topics WHERE CourseId/.test(sql)) return { recordset: [{ id: 1, title: 'Basics' }] };
          if (/WHERE c\.IsActive = 1 ORDER BY/.test(sql)) return { recordset: courses };
          if (/FROM Enrollments WHERE CourseId = @courseId AND StudentId/.test(sql))
            return { recordset: enrolments.filter((e) => e.courseId === p.courseId && e.studentId === p.studentId) };
          if (/INSERT INTO Enrollments/.test(sql)) {
            enrolments.push({ id: 9, courseId: p.courseId, studentId: p.studentId, status: 'Active' });
            courses.find((c) => c.id === p.courseId).enrolledCount++;
            return { recordset: [] };
          }
          if (/UPDATE Enrollments SET Status = 'Dropped'/.test(sql)) {
            const e = enrolments.find((x) => x.courseId === Number(p.courseId) && x.studentId === p.studentId && x.status === 'Active');
            if (e) e.status = 'Dropped';
            return { rowsAffected: [e ? 1 : 0] };
          }
          if (/SELECT Id FROM Courses WHERE CourseCode/.test(sql)) return { recordset: courses.filter((c) => c.courseCode === p.code) };
          if (/INSERT INTO Courses/.test(sql)) {
            courses.push({ id: 3, courseCode: p.courseCode, title: p.title, lecturerId: p.lecturerId, enrolledCount: 0 });
            return { recordset: [{ id: 3 }] };
          }
          if (/FROM Enrollments e JOIN Users u/.test(sql)) return { recordset: [{ id: 6, firstName: 'Alice' }] };
          return { recordset: [{}], rowsAffected: [1] };
        }
      };
    }
  };
}

const token = (id, role) => jwt.sign({ id, role }, 'test-secret');
const student = token(7, 'Student'), lecturer = token(2, 'Lecturer'), otherLecturer = token(3, 'Lecturer');
let server, base;
before(() => { setPool(fakePool()); server = app.listen(0); base = `http://127.0.0.1:${server.address().port}/api/courses`; });
after(() => server.close());

const call = (method, path, tok, body) => fetch(base + path, {
  method,
  headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: `Bearer ${tok}` } : {}) },
  body: body ? JSON.stringify(body) : undefined
});

test('catalogue and course detail are public', async () => {
  assert.equal((await (await call('GET', '/')).json()).length, 2);
  const detail = await (await call('GET', '/1')).json();
  assert.equal(detail.topics.length, 1);
  assert.equal((await call('GET', '/99')).status, 404);
});

test('a student can enrol once, a full course refuses, and dropping works', async () => {
  assert.equal((await call('POST', '/1/enroll', student)).status, 201);
  assert.equal((await call('POST', '/1/enroll', student)).status, 409); // already enrolled
  assert.equal((await call('POST', '/1/enroll', token(8, 'Student'))).status, 409); // full (2 of 2)
  assert.equal((await call('DELETE', '/1/enroll', student)).status, 200);
  assert.equal((await call('DELETE', '/1/enroll', student)).status, 404);
  assert.equal((await call('POST', '/1/enroll', lecturer)).status, 403); // lecturers do not enrol
});

test('only the course lecturer sees the class list', async () => {
  assert.equal((await call('GET', '/1/students', lecturer)).status, 200);
  assert.equal((await call('GET', '/1/students', otherLecturer)).status, 403);
  assert.equal((await call('GET', '/1/students', student)).status, 403);
});

test('creating a course is validated and refuses duplicate codes', async () => {
  const body = { title: 'Cloud Data Engineering', courseCode: 'cs450', department: 'Computer Science', startDate: '2026-02-01', endDate: '2026-06-30' };
  assert.equal((await call('POST', '/', student, body)).status, 403);
  assert.equal((await call('POST', '/', lecturer, { ...body, endDate: '2025-01-01' })).status, 400);
  assert.equal((await call('POST', '/', lecturer, body)).status, 201);
  assert.equal((await call('POST', '/', lecturer, body)).status, 409);
});

test('admin stats need the admin role', async () => {
  assert.equal((await call('GET', '/stats', lecturer)).status, 403);
  assert.equal((await call('GET', '/stats', token(1, 'Admin'))).status, 200);
});

const express = require('express');
const Joi = require('joi');
const { getPool } = require('../config/database');
const { authenticateJWT, authorizeRole } = require('../middleware/auth');

const router = express.Router();

const courseSchema = Joi.object({
  title: Joi.string().min(3).max(255).required(),
  description: Joi.string().allow('', null),
  courseCode: Joi.string().min(3).max(50).required(),
  department: Joi.string().max(100).required(),
  credits: Joi.number().integer().min(1).max(6).default(3),
  level: Joi.string().valid('Undergraduate', 'Graduate', 'PhD').default('Undergraduate'),
  maxStudents: Joi.number().integer().min(1).allow(null),
  startDate: Joi.date().required(),
  endDate: Joi.date().min(Joi.ref('startDate')).required(),
  schedule: Joi.string().max(255).allow('', null),
  location: Joi.string().max(100).allow('', null),
  syllabus: Joi.string().allow('', null)
});

const topicSchema = Joi.object({
  title: Joi.string().min(3).max(255).required(),
  content: Joi.string().allow('', null),
  topicType: Joi.string().valid('Lesson', 'Assignment', 'Quiz', 'Resource', 'Project').default('Lesson'),
  dueDate: Joi.date().allow(null),
  totalPoints: Joi.number().integer().min(1).allow(null)
});

// One SELECT for every course list, so all screens get the same fields.
const COURSE_SELECT = `
  SELECT c.Id AS id, c.Title AS title, c.Description AS description, c.CourseCode AS courseCode,
         c.Department AS department, c.Credits AS credits, c.Level AS level, c.MaxStudents AS maxStudents,
         c.StartDate AS startDate, c.EndDate AS endDate, c.Schedule AS schedule, c.Location AS location,
         c.Syllabus AS syllabus, c.LecturerId AS lecturerId,
         u.FirstName + ' ' + u.LastName AS lecturerName,
         (SELECT COUNT(*) FROM Enrollments e WHERE e.CourseId = c.Id AND e.Status = 'Active') AS enrolledCount,
         (SELECT COUNT(*) FROM Topics t WHERE t.CourseId = c.Id AND t.IsActive = 1) AS topicCount
  FROM Courses c
  LEFT JOIN Users u ON u.Id = c.LecturerId`;

function courseInputs(request, v) {
  return request
    .input('title', v.title)
    .input('description', v.description || null)
    .input('courseCode', v.courseCode.toUpperCase())
    .input('department', v.department)
    .input('credits', v.credits)
    .input('level', v.level)
    .input('maxStudents', v.maxStudents || null)
    .input('startDate', v.startDate)
    .input('endDate', v.endDate)
    .input('schedule', v.schedule || null)
    .input('location', v.location || null)
    .input('syllabus', v.syllabus || null);
}

async function loadCourse(id) {
  const result = await getPool().request().input('id', id)
    .query(`${COURSE_SELECT} WHERE c.Id = @id AND c.IsActive = 1`);
  return result.recordset[0];
}

// Lecturers may only change their own courses; admins may change any.
async function loadOwnedCourse(req, res) {
  const course = await loadCourse(req.params.id);
  if (!course) {
    res.status(404).json({ error: 'Course not found' });
    return null;
  }
  if (req.user.role !== 'Admin' && course.lecturerId !== req.user.id) {
    res.status(403).json({ error: 'You can only manage your own courses' });
    return null;
  }
  return course;
}

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// Public course catalogue.
router.get('/', wrap(async (req, res) => {
  const result = await getPool().request()
    .query(`${COURSE_SELECT} WHERE c.IsActive = 1 ORDER BY c.CourseCode`);
  res.json(result.recordset);
}));

// Admin overview numbers.
router.get('/stats', authenticateJWT, authorizeRole(['Admin']), wrap(async (req, res) => {
  const result = await getPool().request().query(`
    SELECT
      (SELECT COUNT(*) FROM Courses WHERE IsActive = 1) AS courses,
      (SELECT COUNT(*) FROM Users WHERE IsActive = 1 AND Role = 'Student') AS students,
      (SELECT COUNT(*) FROM Users WHERE IsActive = 1 AND Role = 'Lecturer') AS lecturers,
      (SELECT COUNT(*) FROM Enrollments WHERE Status = 'Active') AS activeEnrolments,
      (SELECT COUNT(*) FROM Topics WHERE IsActive = 1) AS topics,
      (SELECT CAST(AVG(Attendance) AS DECIMAL(5,1)) FROM Enrollments WHERE Status = 'Active') AS avgAttendance`);
  const byDepartment = await getPool().request().query(`
    SELECT c.Department AS department, COUNT(DISTINCT c.Id) AS courses,
           COUNT(e.Id) AS enrolments
    FROM Courses c
    LEFT JOIN Enrollments e ON e.CourseId = c.Id AND e.Status = 'Active'
    WHERE c.IsActive = 1
    GROUP BY c.Department
    ORDER BY enrolments DESC`);
  res.json({ ...result.recordset[0], byDepartment: byDepartment.recordset });
}));

// Student: courses I am enrolled in. Lecturer: courses I teach.
router.get('/mine', authenticateJWT, wrap(async (req, res) => {
  const request = getPool().request().input('userId', req.user.id);
  if (req.user.role === 'Student') {
    const result = await request.query(`
      SELECT x.*, e.Status AS enrolmentStatus, e.EnrollmentDate AS enrolledOn, e.Attendance AS attendance,
             e.FinalGrade AS finalGrade, e.LetterGrade AS letterGrade
      FROM (${COURSE_SELECT} WHERE c.IsActive = 1) x
      JOIN Enrollments e ON e.CourseId = x.id AND e.StudentId = @userId AND e.Status IN ('Active', 'Completed')
      ORDER BY x.courseCode`);
    return res.json(result.recordset);
  }
  const result = await request.query(`${COURSE_SELECT} WHERE c.IsActive = 1 AND c.LecturerId = @userId ORDER BY c.CourseCode`);
  res.json(result.recordset);
}));

router.get('/:id', wrap(async (req, res) => {
  const course = await loadCourse(req.params.id);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  const topics = await getPool().request().input('id', req.params.id).query(`
    SELECT Id AS id, Title AS title, Content AS content, TopicType AS topicType, OrderIndex AS orderIndex,
           DueDate AS dueDate, TotalPoints AS totalPoints
    FROM Topics WHERE CourseId = @id AND IsActive = 1 AND IsPublished = 1
    ORDER BY OrderIndex, Id`);
  res.json({ ...course, topics: topics.recordset });
}));

router.post('/', authenticateJWT, authorizeRole(['Lecturer', 'Admin']), wrap(async (req, res) => {
  const { error, value } = courseSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const pool = getPool();
  const dup = await pool.request().input('code', value.courseCode.toUpperCase())
    .query('SELECT Id FROM Courses WHERE CourseCode = @code');
  if (dup.recordset.length) return res.status(409).json({ error: 'That course code is already in use' });

  const result = await courseInputs(pool.request(), value)
    .input('lecturerId', req.user.id)
    .query(`INSERT INTO Courses (Title, Description, CourseCode, LecturerId, Department, Credits, Level, MaxStudents,
                                 StartDate, EndDate, Schedule, Location, Syllabus)
            OUTPUT INSERTED.Id AS id
            VALUES (@title, @description, @courseCode, @lecturerId, @department, @credits, @level, @maxStudents,
                    @startDate, @endDate, @schedule, @location, @syllabus)`);
  res.status(201).json(await loadCourse(result.recordset[0].id));
}));

router.put('/:id', authenticateJWT, authorizeRole(['Lecturer', 'Admin']), wrap(async (req, res) => {
  const course = await loadOwnedCourse(req, res);
  if (!course) return;
  const { error, value } = courseSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const pool = getPool();
  const dup = await pool.request().input('code', value.courseCode.toUpperCase()).input('id', course.id)
    .query('SELECT Id FROM Courses WHERE CourseCode = @code AND Id <> @id');
  if (dup.recordset.length) return res.status(409).json({ error: 'That course code is already in use' });

  await courseInputs(pool.request(), value).input('id', course.id).query(`
    UPDATE Courses SET Title = @title, Description = @description, CourseCode = @courseCode, Department = @department,
           Credits = @credits, Level = @level, MaxStudents = @maxStudents, StartDate = @startDate, EndDate = @endDate,
           Schedule = @schedule, Location = @location, Syllabus = @syllabus, UpdatedAt = GETDATE()
    WHERE Id = @id`);
  res.json(await loadCourse(course.id));
}));

// Soft delete, so enrolment history is kept.
router.delete('/:id', authenticateJWT, authorizeRole(['Lecturer', 'Admin']), wrap(async (req, res) => {
  const course = await loadOwnedCourse(req, res);
  if (!course) return;
  await getPool().request().input('id', course.id)
    .query('UPDATE Courses SET IsActive = 0, UpdatedAt = GETDATE() WHERE Id = @id');
  res.json({ message: 'Course archived' });
}));

router.post('/:id/enroll', authenticateJWT, authorizeRole(['Student']), wrap(async (req, res) => {
  const course = await loadCourse(req.params.id);
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const pool = getPool();
  const existing = await pool.request().input('courseId', course.id).input('studentId', req.user.id)
    .query('SELECT Id AS id, Status AS status FROM Enrollments WHERE CourseId = @courseId AND StudentId = @studentId');
  const row = existing.recordset[0];
  if (row && row.status === 'Active') return res.status(409).json({ error: 'You are already enrolled in this course' });
  if (course.maxStudents && course.enrolledCount >= course.maxStudents) {
    return res.status(409).json({ error: 'This course is full' });
  }

  if (row) {
    await pool.request().input('id', row.id)
      .query("UPDATE Enrollments SET Status = 'Active', EnrollmentDate = GETDATE(), UpdatedAt = GETDATE() WHERE Id = @id");
  } else {
    await pool.request().input('courseId', course.id).input('studentId', req.user.id)
      .query("INSERT INTO Enrollments (StudentId, CourseId, Status) VALUES (@studentId, @courseId, 'Active')");
  }
  res.status(201).json({ message: `Enrolled in ${course.courseCode}` });
}));

router.delete('/:id/enroll', authenticateJWT, authorizeRole(['Student']), wrap(async (req, res) => {
  const result = await getPool().request().input('courseId', req.params.id).input('studentId', req.user.id)
    .query(`UPDATE Enrollments SET Status = 'Dropped', UpdatedAt = GETDATE()
            WHERE CourseId = @courseId AND StudentId = @studentId AND Status = 'Active'`);
  if (!result.rowsAffected[0]) return res.status(404).json({ error: 'You are not enrolled in this course' });
  res.json({ message: 'Course dropped' });
}));

// Class list for the course's lecturer (or an admin).
router.get('/:id/students', authenticateJWT, authorizeRole(['Lecturer', 'Admin']), wrap(async (req, res) => {
  const course = await loadOwnedCourse(req, res);
  if (!course) return;
  const result = await getPool().request().input('id', course.id).query(`
    SELECT u.Id AS id, u.FirstName AS firstName, u.LastName AS lastName, u.Email AS email, u.StudentId AS studentNumber,
           e.EnrollmentDate AS enrolledOn, e.Attendance AS attendance, e.FinalGrade AS finalGrade, e.LetterGrade AS letterGrade
    FROM Enrollments e JOIN Users u ON u.Id = e.StudentId
    WHERE e.CourseId = @id AND e.Status = 'Active'
    ORDER BY u.LastName, u.FirstName`);
  res.json(result.recordset);
}));

router.post('/:id/topics', authenticateJWT, authorizeRole(['Lecturer', 'Admin']), wrap(async (req, res) => {
  const course = await loadOwnedCourse(req, res);
  if (!course) return;
  const { error, value } = topicSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const result = await getPool().request()
    .input('courseId', course.id)
    .input('title', value.title)
    .input('content', value.content || null)
    .input('topicType', value.topicType)
    .input('dueDate', value.dueDate || null)
    .input('totalPoints', value.totalPoints || null)
    .query(`INSERT INTO Topics (CourseId, Title, Content, TopicType, OrderIndex, DueDate, TotalPoints)
            OUTPUT INSERTED.Id AS id
            VALUES (@courseId, @title, @content, @topicType,
                    (SELECT ISNULL(MAX(OrderIndex), 0) + 1 FROM Topics WHERE CourseId = @courseId),
                    @dueDate, @totalPoints)`);
  res.status(201).json({ id: result.recordset[0].id });
}));

module.exports = router;

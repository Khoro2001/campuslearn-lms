const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const { getPool } = require('../config/database');
const { authenticateJWT, authorizeRole } = require('../middleware/auth');

const router = express.Router();

const USER_COLUMNS = `Id AS id, Email AS email, Role AS role, FirstName AS firstName, LastName AS lastName,
  StudentId AS studentId, Department AS department, Bio AS bio, CreatedAt AS createdAt`;

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  firstName: Joi.string().min(2).max(100).required(),
  lastName: Joi.string().min(2).max(100).required(),
  studentId: Joi.string().max(50).allow('', null),
  department: Joi.string().max(100).allow('', null)
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

// Self-registration always creates a Student. Lecturers and admins are created by an admin.
router.post('/register', async (req, res, next) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const pool = getPool();
    const email = value.email.toLowerCase();
    const exists = await pool.request().input('email', email).query('SELECT Id FROM Users WHERE Email = @email');
    if (exists.recordset.length) return res.status(409).json({ error: 'An account with this email already exists' });

    const hash = await bcrypt.hash(value.password, 10);
    const result = await pool.request()
      .input('email', email)
      .input('hash', hash)
      .input('firstName', value.firstName)
      .input('lastName', value.lastName)
      .input('studentId', value.studentId || null)
      .input('department', value.department || null)
      .query(`INSERT INTO Users (Email, PasswordHash, Role, FirstName, LastName, StudentId, Department)
              OUTPUT INSERTED.Id AS id
              VALUES (@email, @hash, 'Student', @firstName, @lastName, @studentId, @department)`);

    const user = {
      id: result.recordset[0].id, email, role: 'Student',
      firstName: value.firstName, lastName: value.lastName,
      studentId: value.studentId || null, department: value.department || null
    };
    res.status(201).json({ token: signToken(user), user });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const result = await getPool().request()
      .input('email', value.email.toLowerCase())
      .query(`SELECT ${USER_COLUMNS}, PasswordHash AS passwordHash FROM Users WHERE Email = @email AND IsActive = 1`);

    const row = result.recordset[0];
    if (!row || !(await bcrypt.compare(value.password, row.passwordHash))) {
      return res.status(401).json({ error: 'Incorrect email or password' });
    }
    delete row.passwordHash;
    res.json({ token: signToken(row), user: row });
  } catch (err) {
    next(err);
  }
});

router.get('/profile', authenticateJWT, async (req, res, next) => {
  try {
    const result = await getPool().request()
      .input('id', req.user.id)
      .query(`SELECT ${USER_COLUMNS} FROM Users WHERE Id = @id AND IsActive = 1`);
    if (!result.recordset.length) return res.status(404).json({ error: 'User not found' });
    res.json(result.recordset[0]);
  } catch (err) {
    next(err);
  }
});

// Admin: every active user with how many courses they teach or take.
router.get('/users', authenticateJWT, authorizeRole(['Admin']), async (req, res, next) => {
  try {
    const result = await getPool().request().query(`
      SELECT u.Id AS id, u.Email AS email, u.Role AS role, u.FirstName AS firstName, u.LastName AS lastName,
             u.StudentId AS studentId, u.Department AS department, u.CreatedAt AS createdAt,
             (SELECT COUNT(*) FROM Courses c WHERE c.LecturerId = u.Id AND c.IsActive = 1) AS coursesTaught,
             (SELECT COUNT(*) FROM Enrollments e WHERE e.StudentId = u.Id AND e.Status = 'Active') AS activeEnrolments
      FROM Users u
      WHERE u.IsActive = 1
      ORDER BY CASE u.Role WHEN 'Admin' THEN 0 WHEN 'Lecturer' THEN 1 ELSE 2 END, u.LastName`);
    res.json(result.recordset);
  } catch (err) {
    next(err);
  }
});

// Admin: create a lecturer or another admin.
router.post('/users', authenticateJWT, authorizeRole(['Admin']), async (req, res, next) => {
  try {
    const schema = registerSchema.keys({ role: Joi.string().valid('Student', 'Lecturer', 'Admin').required() });
    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const pool = getPool();
    const email = value.email.toLowerCase();
    const exists = await pool.request().input('email', email).query('SELECT Id FROM Users WHERE Email = @email');
    if (exists.recordset.length) return res.status(409).json({ error: 'An account with this email already exists' });

    const result = await pool.request()
      .input('email', email)
      .input('hash', await bcrypt.hash(value.password, 10))
      .input('role', value.role)
      .input('firstName', value.firstName)
      .input('lastName', value.lastName)
      .input('studentId', value.studentId || null)
      .input('department', value.department || null)
      .query(`INSERT INTO Users (Email, PasswordHash, Role, FirstName, LastName, StudentId, Department)
              OUTPUT INSERTED.Id AS id
              VALUES (@email, @hash, @role, @firstName, @lastName, @studentId, @department)`);
    res.status(201).json({ id: result.recordset[0].id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

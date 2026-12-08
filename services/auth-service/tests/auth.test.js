// Route tests with a fake SQL pool, so they run without SQL Server.
process.env.JWT_SECRET = 'test-secret';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { setPool } = require('../config/database');
const app = require('../app');

const users = [];
function fakePool() {
  return {
    request() {
      const params = {};
      return {
        input(k, v) { params[k] = v; return this; },
        async query(sql) {
          if (/SELECT Id FROM Users WHERE Email/.test(sql)) return { recordset: users.filter((u) => u.email === params.email) };
          if (/INSERT INTO Users/.test(sql)) {
            const u = { id: users.length + 1, email: params.email, passwordHash: params.hash, role: params.role || 'Student', firstName: params.firstName, lastName: params.lastName };
            users.push(u);
            return { recordset: [{ id: u.id }] };
          }
          if (/PasswordHash AS passwordHash/.test(sql)) return { recordset: users.filter((u) => u.email === params.email).map((u) => ({ ...u })) };
          if (/WHERE Id = @id/.test(sql)) return { recordset: users.filter((u) => u.id === params.id).map(({ passwordHash, ...u }) => u) };
          if (/FROM Users u/.test(sql)) return { recordset: users.map(({ passwordHash, ...u }) => u) };
          throw new Error('Unexpected query: ' + sql);
        }
      };
    }
  };
}

let server, base;
before(async () => {
  users.push({ id: 1, email: 'admin@campuslearn.com', passwordHash: await bcrypt.hash('password', 4), role: 'Admin', firstName: 'System', lastName: 'Administrator' });
  setPool(fakePool());
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api/auth`;
});
after(() => server.close());

const post = (path, body, token) => fetch(base + path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  body: JSON.stringify(body)
});

test('login returns a token and the role from the database', async () => {
  const res = await post('/login', { email: 'Admin@CampusLearn.com', password: 'password' });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.user.role, 'Admin');
  assert.equal(body.user.passwordHash, undefined);
  assert.equal(jwt.verify(body.token, 'test-secret').id, 1);
});

test('wrong password is rejected', async () => {
  const res = await post('/login', { email: 'admin@campuslearn.com', password: 'nope' });
  assert.equal(res.status, 401);
});

test('self-registration always creates a student, and duplicates are refused', async () => {
  const body = { email: 'new@campuslearn.com', password: 'longenough', firstName: 'Thabo', lastName: 'Nkosi', role: 'Admin' };
  assert.equal((await post('/register', body)).status, 400); // role is not accepted here
  delete body.role;
  const res = await post('/register', body);
  assert.equal(res.status, 201);
  assert.equal((await res.json()).user.role, 'Student');
  assert.equal((await post('/register', body)).status, 409);
});

test('profile needs a token; user list is admin only', async () => {
  assert.equal((await fetch(base + '/profile')).status, 401);
  const admin = (await (await post('/login', { email: 'admin@campuslearn.com', password: 'password' })).json()).token;
  const student = (await (await post('/login', { email: 'new@campuslearn.com', password: 'longenough' })).json()).token;
  const me = await fetch(base + '/profile', { headers: { Authorization: `Bearer ${student}` } });
  assert.equal((await me.json()).firstName, 'Thabo');
  assert.equal((await fetch(base + '/users', { headers: { Authorization: `Bearer ${student}` } })).status, 403);
  assert.equal((await fetch(base + '/users', { headers: { Authorization: `Bearer ${admin}` } })).status, 200);
});

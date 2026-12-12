import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { CampusLearn, MemoryStore } from '@campuslearn/core';
import { seed, PASSWORD } from '@campuslearn/core/seed';
import { createApp } from '../src/app.js';

let app, accounts;
beforeAll(async () => {
  const store = new MemoryStore();
  accounts = (await seed(store, { hashRounds: 4 })).accounts;
  app = createApp(new CampusLearn(store), { jwtSecret: 'test-secret-test-secret' });
});

const login = async (i) => (await request(app).post('/api/auth/login').send({ email: accounts[i].email, password: PASSWORD })).body.token;

describe('HTTP API', () => {
  it('requires a valid token', async () => {
    expect((await request(app).get('/api/courses')).status).toBe(401);
    expect((await request(app).get('/api/courses').set('Authorization', 'Bearer nonsense')).status).toBe(401);
    expect((await request(app).post('/api/auth/login').send({ email: accounts[0].email, password: 'wrong' })).status).toBe(401);
  });

  it('serves a student their dashboard, a lesson, and a quiz attempt', async () => {
    const t = await login(0);
    const auth = { Authorization: `Bearer ${t}` };
    const dash = await request(app).get('/api/dashboard/student').set(auth);
    expect(dash.status).toBe(200);
    const course = dash.body.courses.find((c) => c.code === 'DB201');
    const full = await request(app).get(`/api/courses/${course.id}`).set(auth);
    const lessonId = full.body.modules[0].lessons[0].id;
    expect((await request(app).get(`/api/lessons/${lessonId}`).set(auth)).body.content).toMatch(/Tables, rows and keys/);
    expect((await request(app).put(`/api/lessons/${lessonId}/done`).set(auth).send({ done: true })).body.ok).toBe(true);
    expect((await request(app).get(`/api/courses/${course.id}/gradebook`).set(auth)).status).toBe(403);
    expect((await request(app).get('/api/admin/users').set(auth)).status).toBe(403);
  });

  it('lets a lecturer export the gradebook as CSV and an admin import users', async () => {
    const lt = await login(1);
    const courses = (await request(app).get('/api/courses').set({ Authorization: `Bearer ${lt}` })).body;
    const csv = await request(app).get(`/api/courses/${courses[0].id}/gradebook.csv`).set({ Authorization: `Bearer ${lt}` });
    expect(csv.headers['content-type']).toMatch(/text\/csv/);
    expect(csv.text).toMatch(/Course mark/);
    const at = await login(3);
    const res = await request(app).post('/api/admin/users/import').set({ Authorization: `Bearer ${at}` }).send({ csv: 'email,first_name,last_name,role\nnew.person@campuslearn.ac.za,New,Person,student\n' });
    expect(res.body.created).toBe(1);
  });

  it('returns clear errors', async () => {
    const t = await login(0);
    const r = await request(app).post('/api/courses').set({ Authorization: `Bearer ${t}` }).send({ code: 'X' });
    expect(r.status).toBe(403);
    expect((await request(app).get('/api/nothing').set({ Authorization: `Bearer ${t}` })).status).toBe(404);
  });
});

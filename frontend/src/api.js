import { demoApi } from './demo/mockApi';

export const isDemo = import.meta.env.VITE_DEMO === 'true';

const TOKEN_KEY = 'campuslearn-token';
export const session = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY)
};

// Talks to the auth and course services (nginx or Vite routes /api to them).
async function http(method, path, body) {
  const token = session.get();
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

const liveApi = {
  login: (b) => http('POST', '/auth/login', b),
  register: (b) => http('POST', '/auth/register', b),
  profile: () => http('GET', '/auth/profile'),
  users: () => http('GET', '/auth/users'),
  createUser: (b) => http('POST', '/auth/users', b),
  courses: () => http('GET', '/courses'),
  course: (id) => http('GET', `/courses/${id}`),
  mine: () => http('GET', '/courses/mine'),
  stats: () => http('GET', '/courses/stats'),
  createCourse: (b) => http('POST', '/courses', b),
  archiveCourse: (id) => http('DELETE', `/courses/${id}`),
  enroll: (id) => http('POST', `/courses/${id}/enroll`),
  drop: (id) => http('DELETE', `/courses/${id}/enroll`),
  students: (id) => http('GET', `/courses/${id}/students`),
  addTopic: (id, b) => http('POST', `/courses/${id}/topics`, b)
};

export const api = isDemo ? demoApi : liveApi;

import { ROUTES, buildPath } from '@campuslearn/core/routes';

export const isDemo = import.meta.env.VITE_DEMO === 'true';
const TOKEN = 'campuslearn-token';
const DEMO_DB = 'campuslearn-demo-v3';

export const session = {
  get: () => localStorage.getItem(TOKEN),
  set: (t) => localStorage.setItem(TOKEN, t),
  clear: () => localStorage.removeItem(TOKEN)
};

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

// ---------- live mode: HTTP to the API ----------
function pickRoute(fn, args) {
  const candidates = ROUTES.filter((r) => r[2] === fn);
  if (!candidates.length) throw new Error(`Unknown API method ${fn}`);
  // Prefer the route whose path parameters are all present (PUT …/:id when updating).
  return candidates.map((r) => ({ r, params: (r[1].match(/:(\w+)/g) || []).map((p) => p.slice(1)) }))
    .filter((c) => c.params.every((p) => args[p] !== undefined && args[p] !== null && args[p] !== ''))
    .sort((a, b) => b.params.length - a.params.length)[0]?.r || candidates[0];
}

async function http(fn, args = {}) {
  const [method, path] = pickRoute(fn, args);
  const { url, rest } = buildPath(path, args);
  const token = session.get();
  const qs = method === 'GET' && Object.keys(rest).length ? '?' + new URLSearchParams(Object.entries(rest).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString() : '';
  const res = await fetch(`/api${url}${qs}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: method === 'GET' ? undefined : JSON.stringify(rest)
  });
  if (fn === 'gradebookCsv' && res.ok) return { filename: (res.headers.get('Content-Disposition') || '').match(/filename="(.+)"/)?.[1] || 'gradebook.csv', csv: await res.text() };
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error || `Request failed (${res.status})`);
  if (fn === 'login' || fn === 'register') { session.set(data.token); return data.user; }
  return data;
}

// ---------- demo mode: the same rules, running in this browser ----------
let demo;
async function demoService() {
  if (demo) return demo;
  const [{ CampusLearn, MemoryStore }, { seed }] = await Promise.all([import('@campuslearn/core'), import('@campuslearn/core/seed')]);
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(DEMO_DB)); } catch { /* start fresh */ }
  const store = new MemoryStore(saved || {});
  if (!saved) {
    await seed(store, { hashRounds: 6 });
    persist(store);
  }
  demo = { app: new CampusLearn(store), store };
  return demo;
}
function persist(store) {
  try { localStorage.setItem(DEMO_DB, JSON.stringify(store.dump())); } catch { /* storage full: keep working in memory */ }
}

async function local(fn, args = {}) {
  const { app, store } = await demoService();
  const uid = Number(session.get());
  const user = uid ? await store.get('users', uid) : null;
  const actor = user && user.active !== false ? { id: user.id, role: user.role, email: user.email } : null;
  try {
    const result = await app[fn](actor, JSON.parse(JSON.stringify(args)));
    if (fn === 'login' || fn === 'register') session.set(String(result.id));
    persist(store);
    return result;
  } catch (e) {
    throw new ApiError(e.status || 500, e.message);
  }
}

export const api = (fn, args) => (isDemo ? local(fn, args) : http(fn, args));

export async function resetDemo() {
  localStorage.removeItem(DEMO_DB);
  demo = null;
  session.clear();
}

/** Opens an attachment: in the demo the file is in the browser already; otherwise the API streams it. */
export async function openFile(submissionId, index, file) {
  let blob;
  if (isDemo) {
    const f = await local('downloadFile', { submissionId, index });
    blob = new Blob([Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0))], { type: f.type });
  } else {
    const res = await fetch(`/api/submissions/${submissionId}/files/${index}`, { headers: { Authorization: `Bearer ${session.get()}` } });
    if (!res.ok) throw new ApiError(res.status, 'Could not download the file.');
    blob = await res.blob();
  }
  download(blob, file.name);
}

export function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

export const readFileAsBase64 = (file) => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result).split(',')[1] || '');
  r.onerror = () => reject(new Error(`Could not read ${file.name}`));
  r.readAsDataURL(file);
});

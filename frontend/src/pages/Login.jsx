import React, { useState } from 'react';
import { api, isDemo } from '../api';
import { Alert, Field } from '../ui';
import { Logo } from '../App';

const DEMO_ACCOUNTS = [
  { role: 'Student', name: 'Alice Wong', email: 'alice.wong@campuslearn.com' },
  { role: 'Lecturer', name: 'Dr John Smith', email: 'dr.smith@campuslearn.com' },
  { role: 'Admin', name: 'System Administrator', email: 'admin@campuslearn.com' }
];

export default function Login({ onSignedIn }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: '', password: '', firstName: '', lastName: '', studentId: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e, override) {
    e?.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = override || (mode === 'login'
        ? { email: form.email, password: form.password }
        : { email: form.email, password: form.password, firstName: form.firstName, lastName: form.lastName, studentId: form.studentId });
      onSignedIn(await (mode === 'login' || override ? api.login(body) : api.register(body)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-moss-700 p-12 text-paper lg:flex lg:flex-col lg:justify-between">
        <Logo light />
        <div>
          <p className="font-display text-5xl leading-[1.05]">One place for courses, class lists and coursework.</p>
          <p className="mt-6 max-w-md text-paper/75">
            Students enrol and follow their topics and deadlines. Lecturers run their courses and see who is in them.
            Administrators see the whole campus at a glance.
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-6 border-t border-paper/20 pt-6 text-sm">
          <div><dt className="text-paper/60">Services</dt><dd className="font-display text-2xl">2</dd></div>
          <div><dt className="text-paper/60">Database</dt><dd className="font-display text-2xl">SQL Server</dd></div>
          <div><dt className="text-paper/60">Roles</dt><dd className="font-display text-2xl">3</dd></div>
        </dl>
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[40px] border-paper/5" />
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="font-display text-3xl">{mode === 'login' ? 'Welcome back' : 'Create a student account'}</h1>
          <p className="mt-2 text-sm text-ink/60">
            {mode === 'login' ? 'Sign in with your campus email.' : 'Lecturer and admin accounts are created by an administrator.'}
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="First name"><input className="input" required value={form.firstName} onChange={set('firstName')} /></Field>
                <Field label="Last name"><input className="input" required value={form.lastName} onChange={set('lastName')} /></Field>
              </div>
            )}
            <Field label="Email"><input className="input" type="email" required autoComplete="email" value={form.email} onChange={set('email')} /></Field>
            <Field label="Password">
              <input className="input" type="password" required minLength={mode === 'register' ? 8 : undefined}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={set('password')} />
            </Field>
            {mode === 'register' && (
              <Field label="Student number (optional)"><input className="input" value={form.studentId} onChange={set('studentId')} /></Field>
            )}
            <Alert>{error}</Alert>
            <button className="btn-primary w-full py-3" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
          </form>

          <p className="mt-5 text-center text-sm text-ink/60">
            {mode === 'login' ? 'New student? ' : 'Already registered? '}
            <button className="font-semibold text-moss-700 hover:underline" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </p>

          {(isDemo || import.meta.env.DEV) && mode === 'login' && (
            <div className="mt-10">
              <p className="label">Try a demo account (password: password)</p>
              <div className="grid gap-2">
                {DEMO_ACCOUNTS.map((a) => (
                  <button key={a.email} disabled={busy} onClick={() => submit(null, { email: a.email, password: 'password' })}
                    className="card flex items-center justify-between px-4 py-3 text-left transition hover:border-moss-500">
                    <span><span className="block text-sm font-semibold">{a.name}</span><span className="text-xs text-ink/50">{a.email}</span></span>
                    <span className="rounded-full bg-moss-50 px-2.5 py-1 text-xs font-semibold text-moss-700">{a.role}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

import React, { useState } from 'react';
import { api, isDemo } from '../api';
import { Alert, Field } from '../ui';
import { Logo } from '../App';

const DEMO = [
  { role: 'Student', name: 'Naledi Khumalo', email: 'naledi.khumalo@student.campuslearn.ac.za', note: '4 courses, work due, tests to take' },
  { role: 'Lecturer', name: 'Dr Thabo Nkosi', email: 'thabo.nkosi@campuslearn.ac.za', note: 'CS101: marking queue, at-risk students' },
  { role: 'Lecturer', name: 'Prof Sarah Naidoo', email: 'sarah.naidoo@campuslearn.ac.za', note: 'DB201: midterm essays to mark' },
  { role: 'Admin', name: 'Zanele Dube', email: 'admin@campuslearn.ac.za', note: 'People, courses, imports, audit log' }
];

export default function Login({ onSignedIn }) {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ email: '', password: '', firstName: '', lastName: '', studentNumber: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function go(e, override) {
    e?.preventDefault();
    setBusy(true); setError('');
    try {
      const u = override ? await api('login', override) : mode === 'login' ? await api('login', { email: f.email, password: f.password }) : await api('register', f);
      onSignedIn(u);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-moss-900 p-12 text-paper lg:flex lg:flex-col lg:justify-between">
        <Logo light />
        <div>
          <p className="font-display text-5xl leading-[1.05]">Courses, coursework and marks in one place.</p>
          <ul className="mt-8 max-w-md space-y-3 text-paper/80">
            <li>• Full lessons with readings, examples and labs, released week by week</li>
            <li>• Assignments with file uploads, late penalties, marking and feedback</li>
            <li>• Timed quizzes and tests that mark themselves, with essay marking for lecturers</li>
            <li>• Gradebooks, at-risk alerts, discussions, announcements and a deadline calendar</li>
          </ul>
        </div>
        <p className="text-sm text-paper/50">React · Node.js · SQL Server</p>
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[40px] border-paper/5" />
      </section>
      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="font-display text-3xl">{mode === 'login' ? 'Welcome back' : 'Create a student account'}</h1>
          <p className="mt-2 text-sm text-ink/60">{mode === 'login' ? 'Sign in with your university email.' : 'Lecturer and administrator accounts are created by the faculty office.'}</p>
          <form onSubmit={go} className="mt-8 space-y-4">
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="First name"><input className="input" required value={f.firstName} onChange={set('firstName')} /></Field>
                <Field label="Last name"><input className="input" required value={f.lastName} onChange={set('lastName')} /></Field>
              </div>
            )}
            <Field label="Email"><input className="input" type="email" required autoComplete="email" value={f.email} onChange={set('email')} /></Field>
            <Field label="Password" hint={mode === 'register' ? 'At least 8 characters, with a letter and a number.' : null}>
              <input className="input" type="password" required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={f.password} onChange={set('password')} />
            </Field>
            {mode === 'register' && <Field label="Student number (optional)"><input className="input" value={f.studentNumber} onChange={set('studentNumber')} /></Field>}
            <Alert>{error}</Alert>
            <button type="submit" className="btn-primary w-full py-3" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
          </form>
          <p className="mt-5 text-center text-sm text-ink/60">
            {mode === 'login' ? 'New student? ' : 'Already registered? '}
            <button type="button" className="link" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button>
          </p>
          {(isDemo || import.meta.env.DEV) && mode === 'login' && (
            <div className="mt-10">
              <p className="label">Try it as… (password Demo1234)</p>
              <div className="grid gap-2">
                {DEMO.map((a) => (
                  <button type="button" key={a.email} disabled={busy} onClick={() => go(null, { email: a.email, password: 'Demo1234' })} className="card flex items-center justify-between gap-3 px-4 py-3 text-left transition hover:border-moss-500">
                    <span><span className="block text-sm font-semibold">{a.name}</span><span className="text-xs text-ink/50">{a.note}</span></span>
                    <span className="chip bg-moss-50 text-moss-700">{a.role}</span>
                  </button>
                ))}
              </div>
              {isDemo && <p className="mt-3 text-xs text-ink/50">The first sign-in builds the sample university in your browser, which takes a few seconds.</p>}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

import React, { useCallback, useEffect, useState } from 'react';
import { api, isDemo, session } from './api';
import { resetDemo } from './demo/mockApi';
import { Spinner } from './ui';
import Login from './pages/Login';
import StudentHome from './pages/StudentHome';
import LecturerHome from './pages/LecturerHome';
import AdminHome from './pages/AdminHome';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(session.get()));

  useEffect(() => {
    if (!session.get()) return;
    api.profile().then(setUser).catch(() => session.clear()).finally(() => setChecking(false));
  }, []);

  const signIn = useCallback(({ token, user: u }) => { session.set(token); setUser(u); }, []);
  const signOut = () => { session.clear(); setUser(null); };

  if (checking) return <Spinner />;
  if (!user) return <Login onSignedIn={signIn} />;

  const Home = { Student: StudentHome, Lecturer: LecturerHome, Admin: AdminHome }[user.role];
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Logo />
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user.firstName} {user.lastName}</p>
              <p className="text-xs text-ink/50">{user.role}{user.studentId ? ` · ${user.studentId}` : ''}</p>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-moss-700 text-sm font-bold text-paper">
              {user.firstName[0]}{user.lastName[0]}
            </span>
            <button onClick={signOut} className="btn-ghost px-3 py-2">Sign out</button>
          </div>
        </div>
      </header>
      {isDemo && (
        <div className="bg-ink px-4 py-2 text-center text-xs text-paper/80">
          Demo mode: your changes are saved in this browser only.{' '}
          <button className="underline hover:text-paper" onClick={() => { resetDemo(); signOut(); }}>Reset demo data</button>
        </div>
      )}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <Home user={user} />
      </main>
    </div>
  );
}

export function Logo({ light }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={light ? '#f7f4ee' : '#1c5236'} />
        <path d="M7 12l9-5 9 5-9 5z" fill={light ? '#1c5236' : '#f7f4ee'} />
        <path d="M11 15v5c2 2 8 2 10 0v-5" stroke={light ? '#1c5236' : '#f7f4ee'} strokeWidth="2" fill="none" />
      </svg>
      <span className={`font-display text-xl ${light ? 'text-paper' : ''}`}>CampusLearn</span>
    </div>
  );
}

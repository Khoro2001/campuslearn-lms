import React, { useCallback, useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { api, isDemo, resetDemo, session } from './api';
import { AuthContext } from './auth';
import { Spinner } from './ui';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Catalogue from './pages/Catalogue';
import Courses from './pages/Courses';
import Course from './pages/Course';
import Lesson from './pages/Lesson';
import Assignment from './pages/Assignment';
import Quiz from './pages/Quiz';
import QuizBuilder from './pages/QuizBuilder';
import Attempt from './pages/Attempt';
import Thread from './pages/Thread';
import Calendar from './pages/Calendar';
import Profile from './pages/Profile';
import { AdminUsers, AdminCourses, AdminImport, AdminAudit } from './pages/Admin';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!session.get()) { setChecking(false); return; }
    api('me').then(setUser).catch(() => session.clear()).finally(() => setChecking(false));
  }, []);

  const signOut = useCallback(() => { session.clear(); setUser(null); navigate('/'); }, [navigate]);

  if (checking) return <Spinner />;
  if (!user) return <Login onSignedIn={(u) => { setUser(u); navigate('/'); }} />;

  return (
    <AuthContext.Provider value={{ user, setUser, signOut }}>
      <Shell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/catalogue" element={<Catalogue />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:id" element={<Course />} />
          <Route path="/courses/:id/:tab" element={<Course />} />
          <Route path="/lessons/:id" element={<Lesson />} />
          <Route path="/assignments/:id" element={<Assignment />} />
          <Route path="/quizzes/:id" element={<Quiz />} />
          <Route path="/courses/:courseId/quizzes/new" element={<QuizBuilder />} />
          <Route path="/quizzes/:id/edit" element={<QuizBuilder />} />
          <Route path="/attempts/:id" element={<Attempt />} />
          <Route path="/threads/:id" element={<Thread />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/profile" element={<Profile />} />
          {user.role === 'admin' && <>
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/courses" element={<AdminCourses />} />
            <Route path="/admin/import" element={<AdminImport />} />
            <Route path="/admin/audit" element={<AdminAudit />} />
          </>}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Shell>
    </AuthContext.Provider>
  );
}

const NAV = {
  student: [['/', 'Dashboard'], ['/courses', 'My courses'], ['/catalogue', 'Course catalogue'], ['/calendar', 'Calendar']],
  lecturer: [['/', 'Dashboard'], ['/courses', 'My courses'], ['/calendar', 'Calendar'], ['/catalogue', 'Course catalogue']],
  admin: [['/', 'Overview'], ['/admin/users', 'People'], ['/admin/courses', 'Courses'], ['/admin/import', 'Import data'], ['/admin/audit', 'Audit log'], ['/calendar', 'Calendar']]
};

export function Logo({ light }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={light ? '#f7f4ee' : '#1c5236'} />
        <path d="M7 12l9-5 9 5-9 5z" fill={light ? '#1c5236' : '#f7f4ee'} />
        <path d="M11 15v5c2 2 8 2 10 0v-5" stroke={light ? '#1c5236' : '#f7f4ee'} strokeWidth="2" fill="none" />
      </svg>
      <span className={`font-display text-xl ${light ? 'text-paper' : ''}`}>CampusLearn</span>
    </span>
  );
}

function Shell({ children }) {
  const { user, signOut } = React.useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [loc.pathname]);
  const nav = (
    <nav className="flex flex-col gap-0.5">
      {NAV[user.role].map(([to, label]) => (
        <NavLink key={to} to={to} end={to === '/'}
          className={({ isActive }) => `rounded-xl px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-moss-700 text-paper' : 'text-paper/75 hover:bg-white/10 hover:text-paper'}`}>
          {label}
        </NavLink>
      ))}
    </nav>
  );
  const roleName = { student: 'Student', lecturer: 'Lecturer', admin: 'Administrator' }[user.role];
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-moss-900 p-5 text-paper transition-transform lg:sticky lg:top-0 lg:h-screen lg:w-auto lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-full flex-col">
          <div className="mb-8"><Logo light /></div>
          {nav}
          <div className="mt-auto space-y-3 border-t border-white/10 pt-4">
            <NavLink to="/profile" className="flex items-center gap-3 rounded-xl p-2 hover:bg-white/10">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-paper text-sm font-bold text-moss-900">{user.firstName[0]}{user.lastName[0]}</span>
              <span className="min-w-0"><span className="block truncate text-sm font-semibold">{user.name}</span><span className="text-xs text-paper/60">{roleName}</span></span>
            </NavLink>
            <button onClick={signOut} className="w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-paper/75 hover:bg-white/10">Sign out</button>
          </div>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-ink/10 bg-paper/90 px-4 py-3 backdrop-blur lg:hidden">
          <Logo />
          <button className="btn-ghost btn-sm" onClick={() => setOpen(true)} aria-label="Open menu">Menu</button>
        </header>
        {isDemo && (
          <div className="bg-ink px-4 py-1.5 text-center text-xs text-paper/80">
            Live demo: everything runs in your browser and your changes are kept on this device.{' '}
            <button className="underline hover:text-paper" onClick={async () => { await resetDemo(); window.location.reload(); }}>Reset the demo</button>
          </div>
        )}
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}

import React, { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { Alert, Field, Modal, Spinner, Stat, Tabs, fmtDate } from '../ui';
import CourseDetail from './CourseDetail';

export default function AdminHome() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState(null);
  const [courses, setCourses] = useState(null);
  const [tab, setTab] = useState('users');
  const [role, setRole] = useState('All');
  const [adding, setAdding] = useState(false);
  const [view, setView] = useState(null);
  const [msg, setMsg] = useState({});

  const refresh = useCallback(() => {
    api.stats().then(setStats);
    api.users().then(setUsers);
    api.courses().then(setCourses);
  }, []);
  useEffect(refresh, [refresh]);

  async function archive(c) {
    if (!window.confirm(`Archive ${c.courseCode}? Students will no longer see it.`)) return;
    try { await api.archiveCourse(c.id); setMsg({ ok: `${c.courseCode} archived` }); refresh(); } catch (e) { setMsg({ error: e.message }); }
  }

  const maxEnrol = Math.max(1, ...(stats?.byDepartment || []).map((d) => d.enrolments));
  const shownUsers = (users || []).filter((u) => role === 'All' || u.role === role);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold text-moss-700">Administrator</p>
        <h1 className="font-display text-4xl">Campus overview</h1>
      </div>
      {!stats ? <Spinner /> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Stat label="Courses" value={stats.courses} />
          <Stat label="Students" value={stats.students} />
          <Stat label="Lecturers" value={stats.lecturers} />
          <Stat label="Active enrolments" value={stats.activeEnrolments} note={`${(stats.activeEnrolments / Math.max(1, stats.courses)).toFixed(1)} per course`} />
          <Stat label="Average attendance" value={stats.avgAttendance != null ? `${stats.avgAttendance}%` : '—'} />
        </div>
      )}
      {stats?.byDepartment?.length > 0 && (
        <div className="card p-5">
          <p className="label">Active enrolments by department</p>
          <div className="mt-3 space-y-3">
            {stats.byDepartment.map((d) => (
              <div key={d.department} className="grid grid-cols-[minmax(0,160px)_1fr_auto] items-center gap-3 text-sm">
                <span className="truncate">{d.department}</span>
                <div className="h-3 rounded-full bg-ink/5"><div className="h-full rounded-full bg-moss-500" style={{ width: `${(d.enrolments / maxEnrol) * 100}%` }} /></div>
                <span className="font-semibold">{d.enrolments} <span className="font-normal text-ink/50">in {d.courses} courses</span></span>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={tab} onChange={setTab} tabs={[{ id: 'users', label: 'People' }, { id: 'courses', label: 'Courses' }]} />
        {tab === 'users' && (
          <div className="flex gap-2">
            <select className="input w-auto" value={role} onChange={(e) => setRole(e.target.value)}>
              {['All', 'Admin', 'Lecturer', 'Student'].map((r) => <option key={r}>{r}</option>)}
            </select>
            <button className="btn-primary" onClick={() => setAdding(true)}>+ Add person</button>
          </div>
        )}
      </div>
      <Alert kind="ok">{msg.ok}</Alert>
      <Alert>{msg.error}</Alert>

      {tab === 'users' && (!users ? <Spinner /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/50">
              <tr><th className="px-5 py-3">Name</th><th>Role</th><th>Department</th><th className="text-right">Teaching</th><th className="text-right">Enrolled</th><th className="px-5 text-right">Joined</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {shownUsers.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3"><p className="font-semibold">{u.firstName} {u.lastName}</p><p className="text-xs text-ink/50">{u.email}</p></td>
                  <td><span className="rounded-full bg-ink/5 px-2.5 py-1 text-xs font-semibold">{u.role}</span></td>
                  <td>{u.department || '—'}</td>
                  <td className="text-right">{u.role === 'Lecturer' ? u.coursesTaught : '—'}</td>
                  <td className="text-right">{u.role === 'Student' ? u.activeEnrolments : '—'}</td>
                  <td className="px-5 text-right text-ink/60">{fmtDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {tab === 'courses' && (!courses ? <Spinner /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/50">
              <tr><th className="px-5 py-3">Course</th><th>Lecturer</th><th className="text-right">Enrolled</th><th className="text-right">Topics</th><th className="px-5 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {courses.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-3"><p className="font-semibold">{c.title}</p><p className="text-xs text-ink/50">{c.courseCode} · {c.department}</p></td>
                  <td>{c.lecturerName}</td>
                  <td className="text-right">{c.enrolledCount}{c.maxStudents ? ` / ${c.maxStudents}` : ''}</td>
                  <td className="text-right">{c.topicCount}</td>
                  <td className="space-x-3 px-5 text-right">
                    <button className="font-semibold text-moss-700 hover:underline" onClick={() => setView(c.id)}>View</button>
                    <button className="font-semibold text-clay-600 hover:underline" onClick={() => archive(c)}>Archive</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {adding && <AddPerson onClose={() => setAdding(false)} onSaved={(name) => { setAdding(false); setMsg({ ok: `${name} added` }); refresh(); }} />}
      {view && <CourseDetail id={view} onClose={() => setView(null)} />}
    </div>
  );
}

function AddPerson({ onClose, onSaved }) {
  const [f, setF] = useState({ role: 'Lecturer', firstName: '', lastName: '', email: '', password: '', department: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function save(e) {
    e.preventDefault();
    try { await api.createUser(f); onSaved(`${f.firstName} ${f.lastName}`); } catch (err) { setError(err.message); }
  }
  return (
    <Modal title="Add a person" onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <Field label="Role">
          <select className="input" value={f.role} onChange={set('role')}><option>Lecturer</option><option>Admin</option><option>Student</option></select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name"><input className="input" required value={f.firstName} onChange={set('firstName')} /></Field>
          <Field label="Last name"><input className="input" required value={f.lastName} onChange={set('lastName')} /></Field>
        </div>
        <Field label="Email"><input className="input" type="email" required value={f.email} onChange={set('email')} /></Field>
        <Field label="Temporary password"><input className="input" type="password" required minLength={8} value={f.password} onChange={set('password')} /></Field>
        <Field label="Department"><input className="input" value={f.department} onChange={set('department')} /></Field>
        <Alert>{error}</Alert>
        <button className="btn-primary w-full">Add person</button>
      </form>
    </Modal>
  );
}

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { Alert, Empty, Field, Loader, Modal, PageHead, fmtDate, fmtDateTime, relative, useAction, useLoad } from '../ui';
import { CourseForm } from './Courses';

export function AdminUsers() {
  const { user: me } = useAuth();
  const [role, setRole] = useState('');
  const [q, setQ] = useState('');
  const state = useLoad('listUsers', { role }, [role]);
  const [form, setForm] = useState(null);
  const [reset, setReset] = useState(null);
  const act = useAction();
  const update = (u, patch, msg) => act.run(async () => { await api('updateUser', { id: u.id, ...patch }); state.reload(); }, msg);
  return (
    <>
      <PageHead title="People" eyebrow="Accounts and roles"><Link to="/admin/import" className="btn-ghost">Import CSV</Link><button className="btn-primary" onClick={() => setForm({ role: 'student' })}>Add person</button></PageHead>
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="input max-w-xs" placeholder="Search name, email or number" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input w-auto" value={role} onChange={(e) => setRole(e.target.value)}><option value="">Everyone</option><option value="student">Students</option><option value="lecturer">Lecturers</option><option value="admin">Administrators</option></select>
      </div>
      <div className="mb-4">{act.view}</div>
      <Loader state={state}>{(list) => {
        const shown = list.filter((u) => `${u.name} ${u.email} ${u.studentNumber || ''}`.toLowerCase().includes(q.toLowerCase()));
        return (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead><tr><th className="th">Person</th><th className="th">Role</th><th className="th">Department</th><th className="th text-right">Courses</th><th className="th">Last sign-in</th><th className="th" /></tr></thead>
              <tbody className="divide-y divide-ink/10">
                {shown.map((u) => (
                  <tr key={u.id} className={u.active ? '' : 'text-ink/40'}>
                    <td className="td"><span className="font-semibold">{u.name}</span><span className="block text-xs text-ink/50">{u.email}{u.studentNumber ? ` · ${u.studentNumber}` : ''}</span></td>
                    <td className="td">
                      <select className="input w-auto py-1 text-xs" disabled={u.id === me.id} value={u.role} onChange={(e) => update(u, { role: e.target.value }, `${u.name} is now a ${e.target.value}.`)}>
                        <option value="student">Student</option><option value="lecturer">Lecturer</option><option value="admin">Administrator</option>
                      </select>
                    </td>
                    <td className="td">{u.department || '—'}</td>
                    <td className="td text-right">{u.role === 'student' ? `${u.enrolments} enrolled` : u.role === 'lecturer' ? `${u.teaching} taught` : '—'}</td>
                    <td className="td">{u.lastLoginAt ? relative(u.lastLoginAt) : 'never'}</td>
                    <td className="td whitespace-nowrap text-right">
                      <button className="link mr-3 text-xs" onClick={() => setForm(u)}>Edit</button>
                      <button className="link mr-3 text-xs" onClick={() => setReset(u)}>Reset password</button>
                      {u.id !== me.id && <button className={`link text-xs ${u.active ? 'text-clay-600' : ''}`} onClick={() => update(u, { active: !u.active }, u.active ? `${u.name} can no longer sign in.` : `${u.name} can sign in again.`)}>{u.active ? 'Deactivate' : 'Reactivate'}</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }}</Loader>
      {form && <UserForm user={form} onClose={() => setForm(null)} onSaved={() => state.reload()} />}
      {reset && <ResetPassword user={reset} onClose={() => setReset(null)} />}
    </>
  );
}

function UserForm({ user, onClose, onSaved }) {
  const editing = !!user.id;
  const [f, setF] = useState({ email: user.email || '', firstName: user.firstName || '', lastName: user.lastName || '', role: user.role, title: user.title || '', studentNumber: user.studentNumber || '', department: user.department || '', password: '' });
  const act = useAction();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = (e) => {
    e.preventDefault();
    act.run(async () => {
      if (editing) { const { password, role, ...rest } = f; await api('updateUser', { id: user.id, ...rest }); }
      else await api('createUser', f);
      onSaved(); onClose();
    });
  };
  return (
    <Modal title={editing ? `Edit ${user.name}` : 'Add a person'} onClose={onClose}>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        {!editing && <Field label="Role" className="sm:col-span-2"><select className="input" value={f.role} onChange={set('role')}><option value="student">Student</option><option value="lecturer">Lecturer</option><option value="admin">Administrator</option></select></Field>}
        <Field label="First name"><input className="input" required value={f.firstName} onChange={set('firstName')} /></Field>
        <Field label="Last name"><input className="input" required value={f.lastName} onChange={set('lastName')} /></Field>
        <Field label="Email" className="sm:col-span-2"><input className="input" type="email" required value={f.email} onChange={set('email')} /></Field>
        {f.role !== 'student' && <Field label="Title"><input className="input" placeholder="Dr, Prof, Ms…" value={f.title} onChange={set('title')} /></Field>}
        {f.role === 'student' && <Field label="Student number"><input className="input" value={f.studentNumber} onChange={set('studentNumber')} /></Field>}
        <Field label="Department"><input className="input" value={f.department} onChange={set('department')} /></Field>
        {!editing && <Field label="Temporary password" hint="Share it securely; they can change it under My profile." className="sm:col-span-2"><input className="input" required minLength={8} value={f.password} onChange={set('password')} /></Field>}
        <div className="sm:col-span-2">{act.view}</div>
        <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={act.busy}>Save</button></div>
      </form>
    </Modal>
  );
}

function ResetPassword({ user, onClose }) {
  const [password, setPassword] = useState('');
  const act = useAction();
  return (
    <Modal title={`Reset password for ${user.name}`} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); act.run(() => api('resetPassword', { id: user.id, password }), 'Password reset. Give the new password to the person securely.'); }} className="space-y-4">
        <Field label="New password" hint="At least 8 characters, with a letter and a number."><input className="input" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        {act.view}
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Close</button><button className="btn-primary" disabled={act.busy}>Reset</button></div>
      </form>
    </Modal>
  );
}

export function AdminCourses() {
  const state = useLoad('myCourses', {}, []);
  const [form, setForm] = useState(null);
  const [status, setStatus] = useState('');
  const act = useAction();
  const setCourseStatus = (c, s) => act.run(async () => { await api('updateCourse', { id: c.id, status: s }); state.reload(); }, `${c.code} is now ${s}.`);
  return (
    <>
      <PageHead title="Courses" eyebrow="All courses, including drafts"><button className="btn-primary" onClick={() => setForm({})}>New course</button></PageHead>
      <div className="mb-4 flex gap-2"><select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></div>
      <div className="mb-4">{act.view}</div>
      <Loader state={state}>{(list) => (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead><tr><th className="th">Course</th><th className="th">Lecturer</th><th className="th text-right">Students</th><th className="th">Status</th><th className="th" /></tr></thead>
            <tbody className="divide-y divide-ink/10">
              {list.filter((c) => !status || c.status === status).map((c) => (
                <tr key={c.id}>
                  <td className="td"><Link to={`/courses/${c.id}`} className="font-semibold hover:underline">{c.code} {c.title}</Link><span className="block text-xs text-ink/50">{c.department} · {c.term}</span></td>
                  <td className="td">{c.lecturerId ? c.lecturer : <span className="chip bg-clay-100 text-clay-600">not assigned</span>}</td>
                  <td className="td text-right">{c.enrolledCount}{c.capacity ? ` / ${c.capacity}` : ''}</td>
                  <td className="td"><span className="chip bg-ink/5 capitalize">{c.status}</span></td>
                  <td className="td whitespace-nowrap text-right">
                    <button className="link mr-3 text-xs" onClick={() => setForm(c)}>Settings</button>
                    {c.status !== 'published' && <button className="link mr-3 text-xs" onClick={() => setCourseStatus(c, 'published')}>Publish</button>}
                    {c.status !== 'archived' && <button className="link text-xs text-clay-600" onClick={() => window.confirm(`Archive ${c.code}? Students lose access; records are kept.`) && setCourseStatus(c, 'archived')}>Archive</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}</Loader>
      {form && <CourseForm course={form.id ? form : null} onClose={() => setForm(null)} onSaved={() => state.reload()} />}
    </>
  );
}

const TEMPLATES = {
  users: 'email,first_name,last_name,role,student_number,department,password\nlindiwe.sithole2@student.campuslearn.ac.za,Lindiwe,Sithole,student,20261099,Computer Science,Welcome2026\nmark.jacobs@campuslearn.ac.za,Mark,Jacobs,lecturer,,Information Systems,Welcome2026\n',
  enrolments: 'email,course_code\nlindiwe.sithole2@student.campuslearn.ac.za,CS101\nlindiwe.sithole2@student.campuslearn.ac.za,DB201\n'
};

export function AdminImport() {
  const [kind, setKind] = useState('users');
  const [csv, setCsv] = useState('');
  const [result, setResult] = useState(null);
  const act = useAction();
  const load = async (file) => setCsv(await file.text());
  const run = () => act.run(async () => setResult(await api(kind === 'users' ? 'importUsers' : 'importEnrolments', { csv })));
  return (
    <>
      <PageHead title="Import data" eyebrow="Load people and enrolments from a spreadsheet" />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="card space-y-4 p-5">
          <Field label="What are you importing?"><select className="input" value={kind} onChange={(e) => { setKind(e.target.value); setResult(null); }}><option value="users">People (students, lecturers, administrators)</option><option value="enrolments">Enrolments (who takes which course)</option></select></Field>
          <Field label="CSV file" hint="Save from Excel as CSV UTF-8."><input type="file" accept=".csv,text/csv" className="input" onChange={(e) => e.target.files[0] && load(e.target.files[0])} /></Field>
          <Field label="…or paste the rows"><textarea className="input font-mono text-xs" rows="8" value={csv} onChange={(e) => setCsv(e.target.value)} /></Field>
          <div className="flex gap-2"><button className="btn-primary" disabled={act.busy || !csv.trim()} onClick={run}>Import</button><button className="btn-ghost" onClick={() => setCsv(TEMPLATES[kind])}>Fill in an example</button></div>
          {act.view}
          {result && (
            <Alert kind={result.problems.length ? 'warn' : 'ok'}>
              {kind === 'users' ? `${result.created} created, ${result.skipped} already existed.` : `${result.added} enrolled, ${result.already} already enrolled.`}
              {result.problems.length > 0 && <ul className="mt-2 list-disc pl-5">{result.problems.map((p, i) => <li key={i}>{p}</li>)}</ul>}
            </Alert>
          )}
        </section>
        <aside className="card h-fit space-y-3 p-5 text-sm">
          <h2 className="font-display text-lg">Columns</h2>
          {kind === 'users' ? <>
            <p><code>email, first_name, last_name, role, student_number, department, password</code></p>
            <p className="text-ink/60">Role is student, lecturer or admin (student if empty). Password is optional: people without one get <code>Welcome2026</code>. Existing emails are skipped, and every row is checked separately.</p>
          </> : <>
            <p><code>email, course_code</code></p>
            <p className="text-ink/60">The person must already have a student account and the course must exist. Rows that cannot be enrolled are listed with the reason.</p>
          </>}
        </aside>
      </div>
    </>
  );
}

export function AdminAudit() {
  const state = useLoad('auditTrail', { limit: 300 }, []);
  return (
    <>
      <PageHead title="Audit log" eyebrow="Who changed what" />
      <Loader state={state}>{(rows) => (
        !rows.length ? <Empty title="Nothing logged yet" /> : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead><tr><th className="th">When</th><th className="th">Who</th><th className="th">Action</th><th className="th">Detail</th></tr></thead>
              <tbody className="divide-y divide-ink/10">
                {rows.map((r) => <tr key={r.id}><td className="td whitespace-nowrap">{fmtDateTime(r.at)}</td><td className="td">{r.user}</td><td className="td"><span className="chip bg-ink/5">{r.action}</span> <span className="text-xs text-ink/50">{r.entity}{r.entityId ? ` #${r.entityId}` : ''}</span></td><td className="td text-ink/70">{r.detail}</td></tr>)}
              </tbody>
            </table>
          </div>
        )
      )}</Loader>
    </>
  );
}

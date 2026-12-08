import React, { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { Alert, Capacity, Empty, Field, Modal, Spinner, Stat, fmtDate } from '../ui';
import CourseDetail from './CourseDetail';

const blankCourse = { title: '', courseCode: '', department: 'Computer Science', credits: 3, level: 'Undergraduate', maxStudents: '', startDate: '', endDate: '', schedule: '', location: '', description: '' };
const blankTopic = { title: '', topicType: 'Lesson', content: '', dueDate: '', totalPoints: '' };

export default function LecturerHome({ user }) {
  const [courses, setCourses] = useState(null);
  const [selected, setSelected] = useState(null);
  const [students, setStudents] = useState(null);
  const [showNew, setShowNew] = useState(false);
  const [showTopic, setShowTopic] = useState(false);
  const [view, setView] = useState(null);
  const [msg, setMsg] = useState({});

  const refresh = useCallback(() => api.mine().then((list) => {
    setCourses(list);
    setSelected((s) => list.find((c) => c.id === s?.id) || list[0] || null);
  }), []);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    if (!selected) return;
    setStudents(null);
    api.students(selected.id).then(setStudents).catch((e) => setMsg({ error: e.message }));
  }, [selected]);

  const total = (courses || []).reduce((s, c) => s + c.enrolledCount, 0);
  const att = (students || []).filter((s) => s.attendance != null);
  const avgAtt = att.length ? Math.round(att.reduce((s, x) => s + x.attendance, 0) / att.length) : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-moss-700">Lecturer</p>
          <h1 className="font-display text-4xl">Dr {user.lastName}'s courses</h1>
        </div>
        <button className="btn-primary" onClick={() => setShowNew(true)}>+ New course</button>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Courses" value={courses?.length} />
        <Stat label="Students taught" value={courses ? total : null} />
        <Stat label="Topics published" value={courses?.reduce((s, c) => s + c.topicCount, 0)} />
        <Stat label="Attendance in selected course" value={avgAtt != null ? `${avgAtt}%` : '—'} />
      </div>
      <Alert kind="ok">{msg.ok}</Alert>
      <Alert>{msg.error}</Alert>

      {!courses ? <Spinner /> : courses.length === 0 ? <Empty title="You are not teaching any courses yet" hint="Create your first course." /> : (
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <nav className="space-y-2">
            {courses.map((c) => (
              <button key={c.id} onClick={() => setSelected(c)}
                className={`card block w-full p-4 text-left transition ${selected?.id === c.id ? 'border-moss-500 ring-4 ring-moss-100' : 'hover:border-ink/30'}`}>
                <p className="text-xs font-bold tracking-wider text-moss-700">{c.courseCode}</p>
                <p className="font-semibold">{c.title}</p>
                <div className="mt-3"><Capacity enrolled={c.enrolledCount} max={c.maxStudents} /></div>
              </button>
            ))}
          </nav>

          {selected && (
            <section className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl">{selected.title}</h2>
                  <p className="text-sm text-ink/60">{selected.schedule} · {selected.location} · {fmtDate(selected.startDate)} – {fmtDate(selected.endDate)}</p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-ghost" onClick={() => setView(selected.id)}>View topics</button>
                  <button className="btn-primary" onClick={() => setShowTopic(true)}>+ Topic</button>
                </div>
              </div>
              <h3 className="mb-3 mt-6 font-display text-lg">Class list</h3>
              {!students ? <Spinner /> : students.length === 0 ? <p className="text-sm text-ink/50">Nobody has enrolled yet.</p> : (
                <div className="-mx-5 overflow-x-auto sm:mx-0">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead className="text-xs uppercase tracking-wide text-ink/50">
                      <tr><th className="px-5 py-2 sm:px-0">Student</th><th>Number</th><th>Enrolled</th><th className="text-right">Attendance</th><th className="pr-5 text-right sm:pr-0">Grade</th></tr>
                    </thead>
                    <tbody className="divide-y divide-ink/10">
                      {students.map((s) => (
                        <tr key={s.id}>
                          <td className="px-5 py-3 sm:px-0"><p className="font-semibold">{s.firstName} {s.lastName}</p><p className="text-xs text-ink/50">{s.email}</p></td>
                          <td>{s.studentNumber || '—'}</td>
                          <td>{fmtDate(s.enrolledOn)}</td>
                          <td className="text-right">
                            {s.attendance != null ? <span className={s.attendance < 80 ? 'font-semibold text-clay-600' : ''}>{s.attendance}%</span> : '—'}
                          </td>
                          <td className="pr-5 text-right font-semibold sm:pr-0">{s.letterGrade || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="mt-3 px-5 text-xs text-ink/50 sm:px-0">Attendance under 80% is highlighted.</p>
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {showNew && <NewCourse onClose={() => setShowNew(false)} onSaved={(c) => { setShowNew(false); setMsg({ ok: `${c.courseCode} created` }); refresh(); }} />}
      {showTopic && selected && <NewTopic course={selected} onClose={() => setShowTopic(false)} onSaved={() => { setShowTopic(false); setMsg({ ok: 'Topic published' }); refresh(); }} />}
      {view && <CourseDetail id={view} onClose={() => setView(null)} />}
    </div>
  );
}

function NewCourse({ onClose, onSaved }) {
  const [f, setF] = useState(blankCourse);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function save(e) {
    e.preventDefault();
    try {
      onSaved(await api.createCourse({ ...f, credits: Number(f.credits), maxStudents: f.maxStudents ? Number(f.maxStudents) : null }));
    } catch (err) { setError(err.message); }
  }
  return (
    <Modal title="New course" onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <Field label="Title"><input className="input" required value={f.title} onChange={set('title')} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Course code"><input className="input" required value={f.courseCode} onChange={set('courseCode')} placeholder="CS450" /></Field>
          <Field label="Department"><input className="input" required value={f.department} onChange={set('department')} /></Field>
          <Field label="Level">
            <select className="input" value={f.level} onChange={set('level')}><option>Undergraduate</option><option>Graduate</option><option>PhD</option></select>
          </Field>
          <Field label="Credits"><input className="input" type="number" min="1" max="6" value={f.credits} onChange={set('credits')} /></Field>
          <Field label="Starts"><input className="input" type="date" required value={f.startDate} onChange={set('startDate')} /></Field>
          <Field label="Ends"><input className="input" type="date" required value={f.endDate} onChange={set('endDate')} /></Field>
          <Field label="Schedule"><input className="input" value={f.schedule} onChange={set('schedule')} placeholder="Mon, Wed 10:00-11:30" /></Field>
          <Field label="Seats"><input className="input" type="number" min="1" value={f.maxStudents} onChange={set('maxStudents')} placeholder="Unlimited" /></Field>
        </div>
        <Field label="Venue"><input className="input" value={f.location} onChange={set('location')} /></Field>
        <Field label="Description"><textarea className="input" rows="3" value={f.description} onChange={set('description')} /></Field>
        <Alert>{error}</Alert>
        <button className="btn-primary w-full">Create course</button>
      </form>
    </Modal>
  );
}

function NewTopic({ course, onClose, onSaved }) {
  const [f, setF] = useState(blankTopic);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const graded = ['Assignment', 'Quiz', 'Project'].includes(f.topicType);
  async function save(e) {
    e.preventDefault();
    try {
      await api.addTopic(course.id, { ...f, dueDate: graded && f.dueDate ? f.dueDate : null, totalPoints: graded && f.totalPoints ? Number(f.totalPoints) : null });
      onSaved();
    } catch (err) { setError(err.message); }
  }
  return (
    <Modal title={`New topic for ${course.courseCode}`} onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <Field label="Title"><input className="input" required value={f.title} onChange={set('title')} /></Field>
        <Field label="Type">
          <select className="input" value={f.topicType} onChange={set('topicType')}>
            {['Lesson', 'Assignment', 'Quiz', 'Project', 'Resource'].map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        {graded && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Due date"><input className="input" type="date" value={f.dueDate} onChange={set('dueDate')} /></Field>
            <Field label="Points"><input className="input" type="number" min="1" value={f.totalPoints} onChange={set('totalPoints')} /></Field>
          </div>
        )}
        <Field label="Content"><textarea className="input" rows="4" value={f.content} onChange={set('content')} /></Field>
        <Alert>{error}</Alert>
        <button className="btn-primary w-full">Publish topic</button>
      </form>
    </Modal>
  );
}

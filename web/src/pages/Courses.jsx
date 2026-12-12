import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { Bar, Empty, Field, Loader, Mark, Modal, PageHead, useAction, useLoad } from '../ui';

export default function Courses() {
  const { user } = useAuth();
  const state = useLoad('myCourses', {}, []);
  const [creating, setCreating] = useState(false);
  return (
    <>
      <PageHead title={user.role === 'student' ? 'My courses' : 'Courses I teach'}>
        {user.role !== 'student' && <button className="btn-primary" onClick={() => setCreating(true)}>New course</button>}
      </PageHead>
      <Loader state={state}>{(list) => (
        !list.length ? <Empty title="No courses yet" hint={user.role === 'student' ? 'Enrol from the catalogue.' : 'Create your first course.'} /> : (
          <div className="grid gap-4 md:grid-cols-2">
            {list.map((c) => (
              <Link key={c.id} to={`/courses/${c.id}`} className="card block p-5 transition hover:border-moss-500">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold tracking-wider text-moss-700">{c.code} · {c.term}</p>
                  {c.status !== 'published' && <span className="chip bg-ink/5 capitalize">{c.status}</span>}
                </div>
                <p className="mt-1 font-display text-xl leading-snug">{c.title}</p>
                <p className="mt-1 text-sm text-ink/60">{user.role === 'student' ? c.lecturer : `${c.enrolledCount} students`}</p>
                {user.role === 'student' && <>
                  <div className="mt-4 flex items-center gap-3 text-xs"><span className="w-24 text-ink/60">{c.progress}% done</span><Bar value={c.progress} /></div>
                  <p className="mt-2 text-sm">Course mark: <Mark pct={c.grade} /></p>
                </>}
              </Link>
            ))}
          </div>
        )
      )}</Loader>
      {creating && <CourseForm onClose={() => setCreating(false)} />}
    </>
  );
}

export function CourseForm({ course, onClose, onSaved }) {
  const { user } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState(() => ({
    code: course?.code || '', title: course?.title || '', department: course?.department || user.department || '', credits: course?.credits || 12,
    level: course?.level || 'Undergraduate', term: course?.term || '', capacity: course?.capacity || '', schedule: course?.schedule || '',
    location: course?.location || '', summary: course?.summary || '', description: course?.description || '',
    startDate: course?.startDate?.slice(0, 10) || '', endDate: course?.endDate?.slice(0, 10) || '', enrolmentOpen: course ? course.enrolmentOpen : true,
    lecturerId: course?.lecturerId || ''
  }));
  const lecturers = useLoad(user.role === 'admin' ? 'lecturers' : 'me', {}, []);
  const act = useAction();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const save = (e) => {
    e.preventDefault();
    act.run(async () => {
      const body = { ...f, capacity: f.capacity || null, startDate: f.startDate || null, endDate: f.endDate || null, lecturerId: f.lecturerId || null };
      if (user.role !== 'admin') delete body.lecturerId;
      const saved = course ? await api('updateCourse', { id: course.id, ...body }) : await api('createCourse', body);
      if (onSaved) onSaved(saved); else nav(`/courses/${saved.id}`);
      onClose();
    });
  };
  return (
    <Modal title={course ? 'Course settings' : 'New course'} onClose={onClose} wide>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <Field label="Course code"><input className="input" required value={f.code} onChange={set('code')} placeholder="CS201" /></Field>
        <Field label="Title"><input className="input" required value={f.title} onChange={set('title')} /></Field>
        <Field label="Department"><input className="input" required value={f.department} onChange={set('department')} /></Field>
        <Field label="Term"><input className="input" value={f.term} onChange={set('term')} placeholder="Semester 2, 2026" /></Field>
        <Field label="Credits"><input className="input" type="number" min="1" max="60" value={f.credits} onChange={set('credits')} /></Field>
        <Field label="Level"><select className="input" value={f.level} onChange={set('level')}>{['Undergraduate', 'Honours', 'Postgraduate'].map((l) => <option key={l}>{l}</option>)}</select></Field>
        <Field label="Seats" hint="Leave empty for no limit."><input className="input" type="number" min="1" value={f.capacity} onChange={set('capacity')} /></Field>
        <Field label="Schedule"><input className="input" value={f.schedule} onChange={set('schedule')} placeholder="Mon & Wed 10:00–11:30" /></Field>
        <Field label="Starts"><input className="input" type="date" value={f.startDate} onChange={set('startDate')} /></Field>
        <Field label="Ends"><input className="input" type="date" value={f.endDate} onChange={set('endDate')} /></Field>
        <Field label="Venue"><input className="input" value={f.location} onChange={set('location')} /></Field>
        {user.role === 'admin' && (
          <Field label="Lecturer">
            <select className="input" value={f.lecturerId} onChange={set('lecturerId')}>
              <option value="">Not assigned</option>
              {(lecturers.data || []).map?.((l) => <option key={l.id} value={l.id}>{l.name} · {l.department}</option>)}
            </select>
          </Field>
        )}
        <Field label="Short summary" className="sm:col-span-2"><input className="input" maxLength={300} value={f.summary} onChange={set('summary')} /></Field>
        <Field label="Description (Markdown)" className="sm:col-span-2"><textarea className="input font-mono text-xs" rows="6" value={f.description} onChange={set('description')} /></Field>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={f.enrolmentOpen} onChange={set('enrolmentOpen')} /> Students can enrol themselves</label>
        <div className="sm:col-span-2">{act.view}</div>
        <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={act.busy}>{course ? 'Save' : 'Create course'}</button></div>
      </form>
    </Modal>
  );
}

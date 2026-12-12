import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, download } from '../api';
import { useAuth } from '../auth';
import Markdown from '../md';
import { Alert, Bar, Empty, Field, KindChip, Loader, Mark, Modal, PageHead, Tabs, fmtDate, fmtDateTime, fromLocalInput, relative, toLocalInput, useAction, useLoad } from '../ui';
import { CourseForm } from './Courses';

export default function Course() {
  const { id, tab = 'content' } = useParams();
  const nav = useNavigate();
  const state = useLoad('getCourse', { id }, [id]);
  const [editing, setEditing] = useState(false);
  const act = useAction();
  return (
    <Loader state={state}>{(c) => {
      const tabs = [
        { id: 'content', label: 'Content' }, { id: 'assignments', label: 'Assignments' }, { id: 'quizzes', label: 'Quizzes & tests' },
        { id: 'discussions', label: 'Discussions' }, { id: 'announcements', label: 'Announcements' },
        { id: 'grades', label: c.manages ? 'Gradebook' : 'My grades' },
        ...(c.manages ? [{ id: 'insights', label: 'Insights' }, { id: 'people', label: 'People' }] : []),
        { id: 'about', label: 'About' }
      ];
      const setStatus = (status) => act.run(async () => { await api('updateCourse', { id: c.id, status }); state.reload(); }, status === 'published' ? 'Course published. Students can now see it.' : `Course moved to ${status}.`);
      return (
        <>
          <PageHead crumbs={[{ label: 'Courses', to: '/courses' }, { label: c.code }]} eyebrow={`${c.code} · ${c.term || ''}`} title={c.title}>
            {c.manages && <>
              {c.status === 'draft' && <button className="btn-primary" onClick={() => setStatus('published')}>Publish course</button>}
              {c.status === 'published' && <button className="btn-ghost" onClick={() => setStatus('draft')}>Unpublish</button>}
              <button className="btn-ghost" onClick={() => setEditing(true)}>Settings</button>
            </>}
          </PageHead>
          <div className="mb-4 space-y-3">
            {c.manages && c.status !== 'published' && <Alert kind="warn">This course is a <b>{c.status}</b>: students cannot see it.</Alert>}
            {act.view}
          </div>
          <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink/70">
            <span>{c.lecturer?.name || 'No lecturer assigned'}</span><span>{c.schedule}</span><span>{c.location}</span><span>{c.enrolledCount} students</span>
            {c.progress !== null && <span className="flex w-56 items-center gap-2"><span className="whitespace-nowrap">{c.progress}% done</span><Bar value={c.progress} /></span>}
          </div>
          <Tabs tabs={tabs} value={tab} onChange={(t) => nav(`/courses/${c.id}/${t}`, { replace: true })} />
          <div className="mt-6">
            {tab === 'content' && <Content course={c} reload={state.reload} />}
            {tab === 'assignments' && <Assignments course={c} />}
            {tab === 'quizzes' && <Quizzes course={c} />}
            {tab === 'discussions' && <Discussions course={c} />}
            {tab === 'announcements' && <CourseAnnouncements course={c} />}
            {tab === 'grades' && (c.manages ? <Gradebook course={c} /> : <MyGrades course={c} />)}
            {tab === 'insights' && c.manages && <Insights course={c} />}
            {tab === 'people' && c.manages && <People course={c} />}
            {tab === 'about' && <About course={c} />}
          </div>
          {editing && <CourseForm course={c} onClose={() => setEditing(false)} onSaved={() => state.reload()} />}
        </>
      );
    }}</Loader>
  );
}

function About({ course }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
      <div className="card p-6"><Markdown text={course.description || course.summary || 'No description yet.'} /></div>
      <div className="card space-y-3 p-5 text-sm">
        {[['Department', course.department], ['Credits', course.credits], ['Level', course.level], ['Runs', `${fmtDate(course.startDate)} – ${fmtDate(course.endDate)}`], ['Schedule', course.schedule], ['Venue', course.location], ['Seats', course.capacity || 'No limit']].map(([k, v]) => (
          <div key={k}><p className="label">{k}</p><p>{v || '—'}</p></div>
        ))}
        {course.lecturer && <div><p className="label">Lecturer</p><p className="font-semibold">{course.lecturer.name}</p><p className="text-ink/60">{course.lecturer.bio}</p><a className="link" href={`mailto:${course.lecturer.email}`}>{course.lecturer.email}</a></div>}
      </div>
    </div>
  );
}

// ---------------- content ----------------
function Content({ course, reload }) {
  const [moduleForm, setModuleForm] = useState(null);
  const [lessonForm, setLessonForm] = useState(null);
  const act = useAction();
  const move = (kind, id, direction) => act.run(async () => { await api('move', { kind, id, direction }); reload(); });
  const delModule = (m) => window.confirm(`Delete the module "${m.title}"?`) && act.run(async () => { await api('deleteModule', { id: m.id }); reload(); }, 'Module deleted.');
  return (
    <div className="space-y-4">
      {course.manages && <div className="flex flex-wrap gap-2"><button className="btn-primary" onClick={() => setModuleForm({})}>Add module</button>{course.modules.length > 0 && <button className="btn-ghost" onClick={() => setLessonForm({ moduleId: course.modules[0].id })}>Add lesson</button>}</div>}
      {act.view}
      {!course.modules.length && !course.lockedModules.length && <Empty title="No content yet" hint={course.manages ? 'Add a module, then lessons inside it.' : 'Your lecturer has not published any lessons yet.'} />}
      {course.modules.map((m, mi) => (
        <section key={m.id} className="card overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 bg-moss-50/50 px-5 py-4">
            <div>
              <p className="text-xs font-bold tracking-wider text-moss-700">MODULE {mi + 1}{!m.published && ' · HIDDEN'}{m.unlockAt && new Date(m.unlockAt) > new Date() ? ` · OPENS ${fmtDate(m.unlockAt).toUpperCase()}` : ''}</p>
              <h2 className="font-display text-xl">{m.title}</h2>
              {m.summary && <p className="text-sm text-ink/60">{m.summary}</p>}
            </div>
            {course.manages && (
              <div className="flex flex-wrap gap-1">
                <button className="btn-ghost btn-sm" onClick={() => move('modules', m.id, 'up')} aria-label="Move up">↑</button>
                <button className="btn-ghost btn-sm" onClick={() => move('modules', m.id, 'down')} aria-label="Move down">↓</button>
                <button className="btn-ghost btn-sm" onClick={() => setModuleForm(m)}>Edit</button>
                <button className="btn-ghost btn-sm" onClick={() => setLessonForm({ moduleId: m.id })}>+ Lesson</button>
                <button className="btn-danger btn-sm" onClick={() => delModule(m)}>Delete</button>
              </div>
            )}
          </div>
          <ol className="divide-y divide-ink/10">
            {m.lessons.map((l, li) => (
              <li key={l.id} className="flex items-center gap-3 px-5 py-3">
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${l.done ? 'bg-moss-500 text-white' : 'bg-ink/5 text-ink/50'}`}>{l.done ? '✓' : li + 1}</span>
                <Link to={`/lessons/${l.id}`} className="min-w-0 flex-1"><span className="block truncate font-semibold hover:underline">{l.title}</span><span className="text-xs text-ink/50">{l.durationMin} min{!l.published ? ' · hidden' : ''}</span></Link>
                <KindChip kind={l.kind} />
                {course.manages && <span className="flex gap-1"><button className="btn-ghost btn-sm" onClick={() => move('lessons', l.id, 'up')} aria-label="Move up">↑</button><button className="btn-ghost btn-sm" onClick={() => move('lessons', l.id, 'down')} aria-label="Move down">↓</button></span>}
              </li>
            ))}
            {!m.lessons.length && <li className="px-5 py-3 text-sm text-ink/50">No lessons in this module yet.</li>}
          </ol>
        </section>
      ))}
      {course.lockedModules.map((m) => (
        <section key={m.id} className="card flex items-center justify-between px-5 py-4 opacity-70"><div><p className="text-xs font-bold tracking-wider text-ink/50">LOCKED</p><h2 className="font-display text-xl">{m.title}</h2></div><p className="text-sm text-ink/60">Opens {fmtDate(m.unlockAt)}</p></section>
      ))}
      {moduleForm && <ModuleForm course={course} module={moduleForm} onClose={() => setModuleForm(null)} onSaved={reload} />}
      {lessonForm && <LessonForm course={course} lesson={lessonForm} onClose={() => setLessonForm(null)} onSaved={reload} />}
    </div>
  );
}

function ModuleForm({ course, module, onClose, onSaved }) {
  const [f, setF] = useState({ title: module.title || '', summary: module.summary || '', published: module.published ?? true, unlockAt: toLocalInput(module.unlockAt) });
  const act = useAction();
  const save = (e) => { e.preventDefault(); act.run(async () => { await api('saveModule', { courseId: course.id, id: module.id, ...f, unlockAt: fromLocalInput(f.unlockAt) }); onSaved(); onClose(); }); };
  return (
    <Modal title={module.id ? 'Edit module' : 'New module'} onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <Field label="Title"><input className="input" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field label="Summary"><textarea className="input" rows="2" value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} /></Field>
        <Field label="Release on" hint="Students see the module from this date. Leave empty to release now."><input className="input" type="datetime-local" value={f.unlockAt} onChange={(e) => setF({ ...f, unlockAt: e.target.value })} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.published} onChange={(e) => setF({ ...f, published: e.target.checked })} /> Visible to students</label>
        {act.view}
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={act.busy}>Save</button></div>
      </form>
    </Modal>
  );
}

export function LessonForm({ course, lesson, onClose, onSaved }) {
  const [f, setF] = useState({
    moduleId: lesson.moduleId, title: lesson.title || '', kind: lesson.kind || 'reading', durationMin: lesson.durationMin || 20,
    content: lesson.content || '', videoUrl: lesson.videoUrl || '', published: lesson.published ?? true,
    resources: lesson.resources?.length ? lesson.resources : [{ label: '', url: '' }]
  });
  const [preview, setPreview] = useState(false);
  const act = useAction();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const setRes = (i, k, v) => setF({ ...f, resources: f.resources.map((r, j) => (j === i ? { ...r, [k]: v } : r)) });
  const save = (e) => {
    e.preventDefault();
    act.run(async () => {
      const saved = await api('saveLesson', { courseId: course.id, id: lesson.id, ...f, resources: f.resources.filter((r) => r.label || r.url) });
      onSaved(saved); onClose();
    });
  };
  const del = () => window.confirm('Delete this lesson? Students’ progress on it is removed too.') && act.run(async () => { await api('deleteLesson', { id: lesson.id }); onSaved(null); onClose(); });
  return (
    <Modal title={lesson.id ? 'Edit lesson' : 'New lesson'} onClose={onClose} wide>
      <form onSubmit={save} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="Title" className="sm:col-span-2"><input className="input" required value={f.title} onChange={set('title')} /></Field>
          <Field label="Module"><select className="input" value={f.moduleId} onChange={set('moduleId')}>{course.modules.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}</select></Field>
          <Field label="Type"><select className="input" value={f.kind} onChange={set('kind')}><option value="reading">Reading</option><option value="video">Video</option><option value="lab">Lab</option></select></Field>
          <Field label="Minutes"><input className="input" type="number" min="1" value={f.durationMin} onChange={set('durationMin')} /></Field>
          <Field label="Video (YouTube or Vimeo link)" className="sm:col-span-3"><input className="input" value={f.videoUrl} onChange={set('videoUrl')} placeholder="https://www.youtube.com/watch?v=…" /></Field>
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between"><span className="label mb-0">Lesson content (Markdown: # headings, **bold**, `code`, ```code blocks```, tables)</span><button type="button" className="link text-xs" onClick={() => setPreview(!preview)}>{preview ? 'Edit' : 'Preview'}</button></div>
          {preview ? <div className="card max-h-[50vh] overflow-y-auto p-5"><Markdown text={f.content} /></div>
            : <textarea className="input font-mono text-xs leading-relaxed" rows="16" required value={f.content} onChange={set('content')} />}
        </div>
        <div>
          <span className="label">Further reading and downloads</span>
          {f.resources.map((r, i) => (
            <div key={i} className="mb-2 grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
              <input className="input" placeholder="Name" value={r.label} onChange={(e) => setRes(i, 'label', e.target.value)} />
              <input className="input" placeholder="https://…" value={r.url} onChange={(e) => setRes(i, 'url', e.target.value)} />
              <button type="button" className="btn-ghost btn-sm" onClick={() => setF({ ...f, resources: f.resources.filter((_, j) => j !== i) })}>Remove</button>
            </div>
          ))}
          <button type="button" className="link text-sm" onClick={() => setF({ ...f, resources: [...f.resources, { label: '', url: '' }] })}>+ Add a link</button>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.published} onChange={set('published')} /> Visible to students</label>
        {act.view}
        <div className="flex justify-between gap-2">
          {lesson.id ? <button type="button" className="btn-danger" onClick={del}>Delete lesson</button> : <span />}
          <span className="flex gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={act.busy}>Save lesson</button></span>
        </div>
      </form>
    </Modal>
  );
}

// ---------------- assignments ----------------
function Assignments({ course }) {
  const state = useLoad('listAssignments', { courseId: course.id }, [course.id]);
  const [form, setForm] = useState(null);
  return (
    <div className="space-y-4">
      {course.manages && <button className="btn-primary" onClick={() => setForm({})}>New assignment</button>}
      <Loader state={state}>{(list) => (
        !list.length ? <Empty title="No assignments yet" /> : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead><tr><th className="th">Assignment</th><th className="th">Due</th><th className="th text-right">Weight</th><th className="th text-right">{course.manages ? 'Submitted' : 'Status'}</th></tr></thead>
              <tbody className="divide-y divide-ink/10">
                {list.map((a) => (
                  <tr key={a.id}>
                    <td className="td"><Link to={`/assignments/${a.id}`} className="font-semibold hover:underline">{a.title}</Link>{!a.published && <span className="chip ml-2 bg-ink/5">hidden</span>}<span className="block text-xs text-ink/50">{a.points} points · {a.submissionType === 'both' ? 'text or files' : a.submissionType}</span></td>
                    <td className="td whitespace-nowrap">{fmtDateTime(a.dueAt)}<span className="block text-xs text-ink/50">{relative(a.dueAt)}</span></td>
                    <td className="td text-right">{a.weight}%</td>
                    <td className="td text-right">
                      {course.manages ? <>{a.submitted} / {a.students}{a.toMark > 0 && <span className="chip ml-2 bg-clay-100 text-clay-600">{a.toMark} to mark</span>}</>
                        : a.submission ? (a.submission.status === 'graded' ? <Mark pct={Math.round((a.submission.score / a.points) * 1000) / 10} /> : <span className="chip bg-moss-50 text-moss-700">submitted{a.submission.late ? ' late' : ''}</span>)
                          : new Date(a.dueAt) < new Date() ? <span className="chip bg-clay-100 text-clay-600">missing</span> : <span className="chip bg-ink/5">to do</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}</Loader>
      {form && <AssignmentForm course={course} assignment={form} onClose={() => setForm(null)} onSaved={() => state.reload()} />}
    </div>
  );
}

export function AssignmentForm({ course, assignment, onClose, onSaved }) {
  const modules = course.modules || [];
  const [f, setF] = useState({
    title: assignment.title || '', instructions: assignment.instructions || '', moduleId: assignment.moduleId || '', dueAt: toLocalInput(assignment.dueAt),
    points: assignment.points || 100, weight: assignment.weight ?? 10, submissionType: assignment.submissionType || 'both',
    allowLate: assignment.allowLate ?? true, latePenaltyPerDay: assignment.latePenaltyPerDay ?? 10, published: assignment.published ?? true
  });
  const [preview, setPreview] = useState(false);
  const act = useAction();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const save = (e) => { e.preventDefault(); act.run(async () => { const r = await api('saveAssignment', { courseId: course.id, id: assignment.id, ...f, moduleId: f.moduleId || null, dueAt: fromLocalInput(f.dueAt) }); onSaved(r); onClose(); }); };
  return (
    <Modal title={assignment.id ? 'Edit assignment' : 'New assignment'} onClose={onClose} wide>
      <form onSubmit={save} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Title" className="sm:col-span-2"><input className="input" required value={f.title} onChange={set('title')} /></Field>
          <Field label="Module"><select className="input" value={f.moduleId} onChange={set('moduleId')}><option value="">None</option>{modules.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}</select></Field>
          <Field label="Due"><input className="input" type="datetime-local" required value={f.dueAt} onChange={set('dueAt')} /></Field>
          <Field label="Points"><input className="input" type="number" min="1" value={f.points} onChange={set('points')} /></Field>
          <Field label="Weight in the course mark (%)"><input className="input" type="number" min="0" max="100" step="0.5" value={f.weight} onChange={set('weight')} /></Field>
          <Field label="Students hand in"><select className="input" value={f.submissionType} onChange={set('submissionType')}><option value="both">Text or files</option><option value="text">Text only</option><option value="file">Files only</option></select></Field>
          <Field label="Late penalty per day (%)"><input className="input" type="number" min="0" max="100" value={f.latePenaltyPerDay} onChange={set('latePenaltyPerDay')} disabled={!f.allowLate} /></Field>
          <label className="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" checked={f.allowLate} onChange={set('allowLate')} /> Accept late work</label>
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between"><span className="label mb-0">Instructions and marking guide (Markdown)</span><button type="button" className="link text-xs" onClick={() => setPreview(!preview)}>{preview ? 'Edit' : 'Preview'}</button></div>
          {preview ? <div className="card p-5"><Markdown text={f.instructions} /></div> : <textarea className="input font-mono text-xs" rows="10" required value={f.instructions} onChange={set('instructions')} />}
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.published} onChange={set('published')} /> Visible to students</label>
        {act.view}
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={act.busy}>Save</button></div>
      </form>
    </Modal>
  );
}

// ---------------- quizzes ----------------
function Quizzes({ course }) {
  const state = useLoad('listQuizzes', { courseId: course.id }, [course.id]);
  const stateLabel = { open: 'Open', upcoming: 'Opens later', closed: 'Closed' };
  return (
    <div className="space-y-4">
      {course.manages && <Link to={`/courses/${course.id}/quizzes/new`} className="btn-primary">New quiz or test</Link>}
      <Loader state={state}>{(list) => (
        !list.length ? <Empty title="No quizzes or tests yet" /> : (
          <div className="grid gap-3 md:grid-cols-2">
            {list.map((q) => (
              <Link key={q.id} to={`/quizzes/${q.id}`} className="card block p-5 transition hover:border-moss-500">
                <div className="flex items-center justify-between gap-2"><KindChip kind={q.kind} /><span className={`text-xs font-semibold ${q.state === 'open' ? 'text-moss-700' : 'text-ink/50'}`}>{stateLabel[q.state]}{!q.published && ' · hidden'}</span></div>
                <p className="mt-2 font-display text-lg leading-snug">{q.title}</p>
                <p className="mt-1 text-xs text-ink/50">{q.questions} questions{q.timeLimitMin ? ` · ${q.timeLimitMin} min` : ''} · {q.attemptsAllowed} attempt{q.attemptsAllowed > 1 ? 's' : ''} · {q.weight}% of mark</p>
                <p className="mt-1 text-xs text-ink/50">{q.state === 'upcoming' ? `Opens ${fmtDateTime(q.opensAt)}` : q.closesAt ? `Closes ${fmtDateTime(q.closesAt)}` : 'No closing date'}</p>
                <div className="mt-3 text-sm">
                  {course.manages ? <span>{q.attempts} attempts · average <Mark pct={q.average} />{q.toMark > 0 && <span className="chip ml-2 bg-clay-100 text-clay-600">{q.toMark} to mark</span>}</span>
                    : q.inProgress ? <span className="chip bg-sun-100 text-sun-600">in progress</span>
                      : q.best !== null ? <span>Best: <Mark pct={q.best} /></span> : <span className="text-ink/50">Not attempted</span>}
                </div>
              </Link>
            ))}
          </div>
        )
      )}</Loader>
    </div>
  );
}

// ---------------- discussions ----------------
function Discussions({ course }) {
  const state = useLoad('listThreads', { courseId: course.id }, [course.id]);
  const [form, setForm] = useState(false);
  const [f, setF] = useState({ title: '', body: '' });
  const act = useAction();
  const nav = useNavigate();
  const post = (e) => { e.preventDefault(); act.run(async () => { const t = await api('startThread', { courseId: course.id, ...f }); nav(`/threads/${t.id}`); }); };
  return (
    <div className="space-y-4">
      <button className="btn-primary" onClick={() => setForm(true)}>Start a discussion</button>
      <Loader state={state}>{(list) => (
        !list.length ? <Empty title="No discussions yet" hint="Ask a question: someone else probably has the same one." /> : (
          <ul className="card divide-y divide-ink/10">
            {list.map((t) => (
              <li key={t.id}><Link to={`/threads/${t.id}`} className="flex items-start justify-between gap-4 px-5 py-4 hover:bg-ink/[0.02]">
                <span className="min-w-0"><span className="block font-semibold">{t.pinned && '📌 '}{t.title}</span><span className="text-xs text-ink/50">{t.author}{t.authorRole !== 'student' ? ' (staff)' : ''} · {relative(t.lastActivityAt)}{t.locked ? ' · locked' : ''}</span></span>
                <span className="flex shrink-0 items-center gap-2 text-xs">{t.answered && <span className="chip bg-moss-50 text-moss-700">answered</span>}<span className="text-ink/60">{t.replies} replies</span></span>
              </Link></li>
            ))}
          </ul>
        )
      )}</Loader>
      {form && (
        <Modal title="Start a discussion" onClose={() => setForm(false)}>
          <form onSubmit={post} className="space-y-4">
            <Field label="Title"><input className="input" required minLength={4} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
            <Field label="Your question or comment (Markdown)"><textarea className="input" rows="6" required value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></Field>
            {act.view}
            <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setForm(false)}>Cancel</button><button className="btn-primary" disabled={act.busy}>Post</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function CourseAnnouncements({ course }) {
  const state = useLoad('listAnnouncements', { courseId: course.id }, [course.id]);
  const [f, setF] = useState({ title: '', body: '', pinned: false });
  const act = useAction();
  const post = (e) => { e.preventDefault(); act.run(async () => { await api('postAnnouncement', { courseId: course.id, ...f }); setF({ title: '', body: '', pinned: false }); state.reload(); }, 'Announcement posted.'); };
  const del = (a) => window.confirm('Delete this announcement?') && act.run(async () => { await api('deleteAnnouncement', { id: a.id }); state.reload(); });
  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <Loader state={state}>{(list) => (
        <div className="space-y-3">
          {!list.length && <Empty title="No announcements" />}
          {list.map((a) => (
            <article key={a.id} className="card p-5">
              <p className="text-xs font-semibold text-moss-700">{a.author} · {fmtDateTime(a.createdAt)}{a.pinned ? ' · pinned' : ''}</p>
              <h3 className="mt-1 font-display text-lg">{a.title}</h3>
              <Markdown text={a.body} className="mt-2 text-sm" />
              {course.manages && <button className="link mt-2 text-xs text-clay-600" onClick={() => del(a)}>Delete</button>}
            </article>
          ))}
        </div>
      )}</Loader>
      {course.manages && (
        <form onSubmit={post} className="card h-fit space-y-3 p-5">
          <h3 className="font-display text-lg">New announcement</h3>
          <Field label="Title"><input className="input" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
          <Field label="Message"><textarea className="input" rows="5" required value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.pinned} onChange={(e) => setF({ ...f, pinned: e.target.checked })} /> Pin to the top</label>
          {act.view}
          <button className="btn-primary w-full" disabled={act.busy}>Post to {course.enrolledCount} students</button>
        </form>
      )}
    </div>
  );
}

// ---------------- grades ----------------
const statusChip = { marked: null, 'awaiting marking': 'bg-sun-100 text-sun-600', missing: 'bg-clay-100 text-clay-600', 'not due': 'bg-ink/5 text-ink/60' };

function MyGrades({ course }) {
  const state = useLoad('myGrades', { courseId: course.id }, [course.id]);
  return (
    <Loader state={state}>{(g) => (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="card p-4"><p className="label">Course mark so far</p><p className="font-display text-4xl"><Mark pct={g.current} /></p><p className="text-xs text-ink/50">{g.band || 'No marks yet'}</p></div>
          <div className="card p-4"><p className="label">Weight counted so far</p><p className="font-display text-4xl">{g.weightCounted}%</p><p className="text-xs text-ink/50">of {g.weightTotal}% set in this course</p></div>
          <div className="card p-4 text-sm text-ink/70"><p className="label">How it is worked out</p>Each item's percentage, weighted by its share of the course mark. Missed deadlines count as zero; work waiting to be marked is not counted yet.</div>
        </div>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr><th className="th">Item</th><th className="th">Due</th><th className="th text-right">Weight</th><th className="th text-right">Mark</th></tr></thead>
            <tbody className="divide-y divide-ink/10">
              {g.items.map((i) => (
                <tr key={i.key}>
                  <td className="td"><Link className="font-semibold hover:underline" to={i.kind === 'assignment' ? `/assignments/${i.id}` : `/quizzes/${i.id}`}>{i.title}</Link> <KindChip kind={i.kind} /></td>
                  <td className="td">{fmtDate(i.due)}</td><td className="td text-right">{i.weight}%</td>
                  <td className="td text-right">{i.status === 'marked' ? <Mark pct={i.pct} /> : <span className={`chip ${statusChip[i.status]}`}>{i.status}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )}</Loader>
  );
}

function Gradebook({ course }) {
  const state = useLoad('gradebook', { courseId: course.id }, [course.id]);
  const act = useAction();
  const exportCsv = () => act.run(async () => { const r = await api('gradebookCsv', { courseId: course.id }); download(new Blob(['﻿' + r.csv], { type: 'text/csv' }), r.filename); });
  return (
    <Loader state={state}>{(gb) => (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink/70">{gb.summary.students} students · average <Mark pct={gb.summary.average} /> · {gb.summary.passing} passing · {gb.summary.distinctions} distinctions</p>
          <button className="btn-ghost" onClick={exportCsv}>Download CSV</button>
        </div>
        {act.view}
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr><th className="th sticky left-0 bg-white">Student</th>{gb.items.map((i) => <th key={i.key} className="th min-w-[110px] text-right" title={i.title}><span className="block max-w-[140px] truncate">{i.title}</span><span className="font-normal normal-case">{i.weight}%</span></th>)}<th className="th text-right">Course mark</th><th className="th text-right">Lessons</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {gb.rows.map((r) => (
                <tr key={r.student.id}>
                  <td className="td sticky left-0 z-[1] whitespace-nowrap bg-white"><span className="font-semibold">{r.student.name}</span><span className="block text-xs text-ink/50">{r.student.studentNumber}</span></td>
                  {r.items.map((i) => <td key={i.key} className="td text-right">{i.status === 'marked' || i.status === 'missing' ? <Mark pct={i.pct} /> : i.status === 'awaiting marking' ? <span className="chip bg-sun-100 text-sun-600">to mark</span> : <span className="text-ink/30">·</span>}</td>)}
                  <td className="td text-right"><Mark pct={r.current} /><span className="block text-xs text-ink/50">{r.band}</span></td>
                  <td className="td text-right">{r.progress}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )}</Loader>
  );
}

function Insights({ course }) {
  const state = useLoad('courseInsights', { courseId: course.id }, [course.id]);
  return (
    <Loader state={state}>{(d) => (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[['Students', d.summary.students], ['Average mark', d.summary.average === null ? '—' : `${d.summary.average}%`], ['Passing', d.summary.passing], ['At risk', d.summary.atRisk]].map(([k, v]) => <div key={k} className="card p-4"><p className="label">{k}</p><p className="font-display text-3xl">{v}</p></div>)}
        </div>
        <section className="card overflow-x-auto">
          <h2 className="p-5 pb-2 font-display text-xl">How each assessment went</h2>
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr><th className="th">Item</th><th className="th text-right">Marked</th><th className="th text-right">Average</th><th className="th w-1/3" /></tr></thead>
            <tbody className="divide-y divide-ink/10">
              {d.items.map((i) => <tr key={i.key}><td className="td">{i.title} <KindChip kind={i.kind} /></td><td className="td text-right">{i.marked}</td><td className="td text-right"><Mark pct={i.average} /></td><td className="td"><Bar value={i.average} tone={i.average !== null && i.average < 50 ? 'clay' : 'moss'} /></td></tr>)}
            </tbody>
          </table>
        </section>
        <section className="card overflow-x-auto">
          <h2 className="p-5 pb-2 font-display text-xl">Students</h2>
          <table className="w-full min-w-[720px] text-sm">
            <thead><tr><th className="th">Student</th><th className="th text-right">Mark</th><th className="th text-right">Lessons</th><th className="th text-right">Missed</th><th className="th">Last active</th><th className="th">Flags</th></tr></thead>
            <tbody className="divide-y divide-ink/10">
              {d.students.sort((a, b) => b.atRisk - a.atRisk).map((s) => (
                <tr key={s.student.id} className={s.atRisk ? 'bg-clay-100/30' : ''}>
                  <td className="td"><span className="font-semibold">{s.student.name}</span><a className="block text-xs link" href={`mailto:${s.student.email}`}>{s.student.email}</a></td>
                  <td className="td text-right"><Mark pct={s.current} /></td><td className="td text-right">{s.progress}%</td><td className="td text-right">{s.missing}</td>
                  <td className="td">{s.lastActive ? relative(s.lastActive) : 'never'}</td>
                  <td className="td text-xs text-clay-600">{s.atRisk ? s.reasons.join(' · ') : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    )}</Loader>
  );
}

function People({ course }) {
  const state = useLoad('roster', { courseId: course.id }, [course.id]);
  const [emails, setEmails] = useState('');
  const act = useAction();
  const add = (e) => { e.preventDefault(); act.run(async () => { const r = await api('addStudents', { courseId: course.id, emails: emails.split(/[\s,;]+/).filter(Boolean) }); setEmails(''); state.reload(); return r; }, (r) => `${r.added} added, ${r.already} already enrolled${r.problems.length ? `. Problems: ${r.problems.join('; ')}` : '.'}`); };
  const remove = (s) => window.confirm(`Remove ${s.name} from ${course.code}? Their work is kept.`) && act.run(async () => { await api('removeStudent', { courseId: course.id, userId: s.id }); state.reload(); }, 'Removed.');
  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <Loader state={state}>{(list) => (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead><tr><th className="th">Student</th><th className="th">Number</th><th className="th">Enrolled</th><th className="th" /></tr></thead>
            <tbody className="divide-y divide-ink/10">
              {list.map((s) => <tr key={s.id}><td className="td"><span className="font-semibold">{s.name}</span><span className="block text-xs text-ink/50">{s.email}</span></td><td className="td">{s.studentNumber || '—'}</td><td className="td">{fmtDate(s.enrolledAt)}</td><td className="td text-right"><button className="link text-xs text-clay-600" onClick={() => remove(s)}>Remove</button></td></tr>)}
            </tbody>
          </table>
        </div>
      )}</Loader>
      <form onSubmit={add} className="card h-fit space-y-3 p-5">
        <h3 className="font-display text-lg">Add students</h3>
        <Field label="Student emails" hint="Separate with commas, spaces or new lines."><textarea className="input" rows="4" value={emails} onChange={(e) => setEmails(e.target.value)} /></Field>
        {act.view}
        <button className="btn-primary w-full" disabled={act.busy || !emails.trim()}>Enrol</button>
      </form>
    </div>
  );
}

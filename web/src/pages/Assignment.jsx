import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, openFile, readFileAsBase64 } from '../api';
import Markdown from '../md';
import { Alert, Field, Loader, Mark, PageHead, fmtDateTime, relative, useAction, useLoad } from '../ui';
import { AssignmentForm } from './Course';

const kb = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export default function Assignment() {
  const { id } = useParams();
  const state = useLoad('getAssignment', { id }, [id]);
  const course = useLoad('getCourse', { id: state.data?.courseId }, [state.data?.courseId]);
  const [editing, setEditing] = useState(false);
  const nav = useNavigate();
  const act = useAction();
  const del = (a) => window.confirm('Delete this assignment?') && act.run(async () => { await api('deleteAssignment', { id: a.id }); nav(`/courses/${a.courseId}/assignments`); });
  return (
    <Loader state={state}>{(a) => (
      <>
        <PageHead crumbs={[{ label: 'Courses', to: '/courses' }, { label: course.data?.code || 'Course', to: `/courses/${a.courseId}/assignments` }, { label: 'Assignment' }]} title={a.title}>
          {a.manages && <><button className="btn-ghost" onClick={() => setEditing(true)}>Edit</button><button className="btn-danger" onClick={() => del(a)}>Delete</button></>}
        </PageHead>
        <div className="mb-6 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink/70">
          <span>Due <b>{fmtDateTime(a.dueAt)}</b> ({relative(a.dueAt)})</span><span>{a.points} points</span><span>{a.weight}% of the course mark</span>
          <span>{a.allowLate ? `Late work: −${a.latePenaltyPerDay}% per day` : 'No late submissions'}</span>
        </div>
        {act.view}
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <article className="card p-6"><Markdown text={a.instructions} /></article>
          {a.manages ? null : <StudentPanel a={a} reload={state.reload} />}
        </div>
        {a.manages && <Marking assignment={a} />}
        {editing && course.data && <AssignmentForm course={course.data} assignment={a} onClose={() => setEditing(false)} onSaved={() => state.reload()} />}
      </>
    )}</Loader>
  );
}

function StudentPanel({ a, reload }) {
  const s = a.submission;
  const [text, setText] = useState(s?.text || '');
  const [files, setFiles] = useState([]);
  const act = useAction();
  const graded = s?.status === 'graded';
  const submit = (e) => {
    e.preventDefault();
    act.run(async () => {
      const payload = [];
      for (const f of files) {
        if (f.size > 2 * 1024 * 1024) throw new Error(`${f.name} is larger than 2 MB.`);
        payload.push({ name: f.name, type: f.type, data: await readFileAsBase64(f) });
      }
      await api('submit', { assignmentId: a.id, text, files: payload.length ? payload : s?.files?.length ? undefined : [] });
      setFiles([]);
      await reload();
    }, 'Submitted. You can replace it until it is marked.');
  };
  return (
    <aside className="space-y-4">
      {s && (
        <section className="card p-5">
          <h2 className="font-display text-lg">Your submission</h2>
          <p className="text-sm text-ink/60">Handed in {fmtDateTime(s.submittedAt)}{s.late ? ' (late)' : ''}{s.attempt > 1 ? ` · version ${s.attempt}` : ''}</p>
          {s.files?.length > 0 && <ul className="mt-2 space-y-1 text-sm">{s.files.map((f, i) => <li key={i}><button className="link" onClick={() => openFile(s.id, i, f)}>{f.name}</button> <span className="text-ink/50">{kb(f.size)}</span></li>)}</ul>}
          {graded && (
            <div className="mt-4 rounded-xl bg-moss-50 p-4">
              <p className="label">Mark</p>
              <p className="font-display text-3xl">{s.score} / {a.points} <span className="text-lg"><Mark pct={Math.round((s.score / a.points) * 1000) / 10} /></span></p>
              {s.rawScore !== null && s.rawScore !== s.score && <p className="text-xs text-clay-600">Late penalty applied: {s.rawScore} before penalty.</p>}
              {s.feedback && <><p className="label mt-3">Feedback</p><Markdown text={s.feedback} className="text-sm" /></>}
            </div>
          )}
        </section>
      )}
      {!graded && (a.closed ? <Alert kind="warn">The due date has passed and this assignment does not accept late work.</Alert> : (
        <form onSubmit={submit} className="card space-y-4 p-5">
          <h2 className="font-display text-lg">{s ? 'Replace your submission' : 'Hand in your work'}</h2>
          {new Date(a.dueAt) < new Date() && <Alert kind="warn">This is past the due date, so a late penalty of {a.latePenaltyPerDay}% per day will apply.</Alert>}
          {a.submissionType !== 'file' && <Field label="Your answer (Markdown)"><textarea className="input" rows="8" value={text} onChange={(e) => setText(e.target.value)} /></Field>}
          {a.submissionType !== 'text' && (
            <Field label="Files" hint="Up to 5 files, 2 MB each: PDF, Word, Excel, PowerPoint, text, code, zip or images.">
              <input type="file" multiple className="input" onChange={(e) => setFiles([...e.target.files].slice(0, 5))} />
            </Field>
          )}
          {act.view}
          <button className="btn-primary w-full" disabled={act.busy}>{act.busy ? 'Uploading…' : s ? 'Replace submission' : 'Submit'}</button>
        </form>
      ))}
    </aside>
  );
}

function Marking({ assignment }) {
  const state = useLoad('submissionsFor', { assignmentId: assignment.id }, [assignment.id]);
  const [open, setOpen] = useState(null);
  return (
    <section className="mt-8">
      <h2 className="mb-3 font-display text-2xl">Submissions</h2>
      <Loader state={state}>{(d) => {
        const handed = d.rows.filter((r) => r.submission);
        return (
          <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
            <div className="card overflow-hidden">
              <p className="border-b border-ink/10 px-4 py-3 text-sm text-ink/60">{handed.length} of {d.rows.length} handed in · {handed.filter((r) => r.submission.status === 'submitted').length} to mark</p>
              <ul className="max-h-[70vh] divide-y divide-ink/10 overflow-y-auto">
                {d.rows.map((r) => (
                  <li key={r.student.id}>
                    <button disabled={!r.submission} onClick={() => setOpen(r.submission.id)} className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm ${open === r.submission?.id ? 'bg-moss-50' : 'hover:bg-ink/[0.02]'} disabled:cursor-default`}>
                      <span><span className="block font-semibold">{r.student.name}</span><span className="text-xs text-ink/50">{r.submission ? `${fmtDateTime(r.submission.submittedAt)}${r.submission.late ? ' · late' : ''}` : 'not handed in'}</span></span>
                      {r.submission ? (r.submission.status === 'graded' ? <span className="font-semibold">{r.submission.score}/{assignment.points}</span> : <span className="chip bg-sun-100 text-sun-600">to mark</span>) : <span className="chip bg-ink/5 text-ink/50">—</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>{open ? <MarkPanel key={open} id={open} points={assignment.points} onDone={() => state.reload()} /> : <div className="card p-6 text-sm text-ink/50">Choose a submission to mark it.</div>}</div>
          </div>
        );
      }}</Loader>
    </section>
  );
}

function MarkPanel({ id, points, onDone }) {
  const state = useLoad('getSubmission', { id }, [id]);
  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');
  const act = useAction();
  const loaded = state.data;
  React.useEffect(() => { if (loaded) { setScore(loaded.rawScore ?? ''); setFeedback(loaded.feedback || ''); } }, [loaded]);
  const save = (e) => { e.preventDefault(); act.run(async () => { await api('grade', { submissionId: id, score, feedback }); await state.reload(); onDone(); }, 'Mark saved. The student can see it now.'); };
  return (
    <Loader state={state}>{(s) => (
      <div className="card space-y-4 p-5">
        <div><h3 className="font-display text-xl">{s.student.name}</h3><p className="text-xs text-ink/50">{s.student.studentNumber} · handed in {fmtDateTime(s.submittedAt)}{s.late ? ` · late, ${s.penalty}% penalty` : ''}</p></div>
        {s.text && <div className="rounded-xl bg-paper p-4"><Markdown text={s.text} className="text-sm" /></div>}
        {s.files?.length > 0 && <ul className="text-sm">{s.files.map((f, i) => <li key={i}><button className="link" onClick={() => openFile(s.id, i, f)}>Download {f.name}</button> <span className="text-ink/50">{kb(f.size)}</span></li>)}</ul>}
        <form onSubmit={save} className="space-y-3 border-t border-ink/10 pt-4">
          <Field label={`Mark out of ${points}`} hint={s.penalty ? `The ${s.penalty}% late penalty is taken off automatically.` : null}><input className="input" type="number" step="0.5" min="0" max={points} required value={score} onChange={(e) => setScore(e.target.value)} /></Field>
          <Field label="Feedback (Markdown)"><textarea className="input" rows="5" value={feedback} onChange={(e) => setFeedback(e.target.value)} /></Field>
          {act.view}
          <button className="btn-primary w-full" disabled={act.busy}>{s.status === 'graded' ? 'Update mark' : 'Save mark'}</button>
        </form>
      </div>
    )}</Loader>
  );
}

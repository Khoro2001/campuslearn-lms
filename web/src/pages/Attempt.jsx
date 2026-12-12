import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import Markdown from '../md';
import { Alert, Field, Loader, Mark, PageHead, fmtDateTime, useAction, useLoad } from '../ui';

export default function Attempt() {
  const { id } = useParams();
  const state = useLoad('getAttempt', { id }, [id]);
  return <Loader state={state}>{(a) => (a.submittedAt ? <Review a={a} reload={state.reload} /> : <Take a={a} onDone={state.reload} />)}</Loader>;
}

function Answer({ q, value, onChange, disabled }) {
  if (q.type === 'single') return <div className="space-y-2">{q.options.map((o) => <label key={o.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink/10 p-3 hover:border-moss-500"><input type="radio" disabled={disabled} checked={value === o.id} onChange={() => onChange(o.id)} className="mt-1" /><Markdown text={o.text} className="!text-sm" /></label>)}</div>;
  if (q.type === 'multiple') return <div className="space-y-2"><p className="text-xs text-ink/50">Select all that apply.</p>{q.options.map((o) => <label key={o.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink/10 p-3 hover:border-moss-500"><input type="checkbox" disabled={disabled} checked={(value || []).includes(o.id)} onChange={(e) => onChange(e.target.checked ? [...(value || []), o.id] : (value || []).filter((x) => x !== o.id))} className="mt-1" /><Markdown text={o.text} className="!text-sm" /></label>)}</div>;
  if (q.type === 'truefalse') return <div className="flex gap-3">{[true, false].map((v) => <label key={String(v)} className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-ink/10 p-3 font-semibold hover:border-moss-500"><input type="radio" disabled={disabled} checked={value === v} onChange={() => onChange(v)} />{v ? 'True' : 'False'}</label>)}</div>;
  if (q.type === 'essay') return <textarea className="input" rows="8" disabled={disabled} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="Write your answer" />;
  return <input className="input max-w-sm" disabled={disabled} inputMode={q.type === 'numeric' ? 'decimal' : 'text'} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={q.type === 'numeric' ? 'A number' : 'Your answer'} />;
}

function Take({ a, onDone }) {
  const [answers, setAnswers] = useState(a.answers || {});
  const [saved, setSaved] = useState(null);
  const offset = useRef(new Date(a.serverNow) - new Date()); // server clock minus this device's clock
  const [left, setLeft] = useState(() => new Date(a.deadlineAt) - (Date.now() + offset.current));
  const dirty = useRef(false);
  const act = useAction();
  const submitting = useRef(false);

  const submit = async (auto) => {
    if (submitting.current) return;
    if (!auto && !window.confirm('Submit your answers? You cannot change them afterwards.')) return;
    submitting.current = true;
    await act.run(async () => { await api('submitAttempt', { id: a.id, answers }); onDone(); });
    submitting.current = false;
  };

  useEffect(() => {
    const t = setInterval(() => {
      const ms = new Date(a.deadlineAt) - (Date.now() + offset.current);
      setLeft(ms);
      if (ms <= 0) { clearInterval(t); submit(true); }
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a.deadlineAt, answers]);

  useEffect(() => {
    if (!dirty.current) return undefined;
    const t = setTimeout(() => api('saveAnswers', { id: a.id, answers }).then((r) => { setSaved(r.savedAt); dirty.current = false; }).catch((e) => act.setMsg({ kind: 'error', text: e.message })), 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers]);

  const change = (qid, v) => { dirty.current = true; setAnswers((s) => ({ ...s, [qid]: v })); };
  const answered = a.questions.filter((q) => answers[q.id] !== undefined && answers[q.id] !== '' && !(Array.isArray(answers[q.id]) && !answers[q.id].length)).length;
  const timed = !!a.quiz.timeLimitMin;
  const mm = Math.max(0, Math.floor(left / 60000)), ss = Math.max(0, Math.floor((left % 60000) / 1000));

  return (
    <div className="mx-auto max-w-3xl">
      <PageHead crumbs={[{ label: a.quiz.title, to: `/quizzes/${a.quiz.id}` }, { label: 'Attempt' }]} title={a.quiz.title} />
      <div className="sticky top-0 z-10 -mx-4 mb-6 flex items-center justify-between gap-3 border-b border-ink/10 bg-paper/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        <span className="text-sm text-ink/70">{answered} of {a.questions.length} answered{saved && ` · saved ${new Date(saved).toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`}</span>
        {timed && <span className={`font-mono text-lg font-semibold ${left < 120000 ? 'text-clay-600' : ''}`} aria-live="polite">{String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}</span>}
      </div>
      <div className="space-y-4">
        {a.questions.map((q, i) => (
          <section key={q.id} className="card p-5 sm:p-6">
            <p className="mb-2 text-xs font-bold tracking-wider text-ink/50">QUESTION {i + 1} · {q.points} POINT{q.points === 1 ? '' : 'S'}</p>
            <Markdown text={q.prompt} className="mb-4" />
            <Answer q={q} value={answers[q.id]} onChange={(v) => change(q.id, v)} />
          </section>
        ))}
      </div>
      <div className="mt-6 space-y-3">{act.view}<button className="btn-primary w-full py-3" disabled={act.busy} onClick={() => submit(false)}>Submit answers</button></div>
    </div>
  );
}

function Review({ a, reload }) {
  const staff = !!a.student;
  const [marks, setMarks] = useState({});
  const act = useAction();
  const pct = a.score !== null ? Math.round((a.score / a.maxScore) * 1000) / 10 : null;
  const saveMarks = () => act.run(async () => { await api('markAttempt', { id: a.id, marks }); setMarks({}); reload(); }, 'Marks saved.');
  const fmtAnswer = (q, v) => {
    if (v === undefined || v === null || v === '') return <span className="text-ink/40">No answer</span>;
    if (q.type === 'single') return q.options.find((o) => o.id === v)?.text;
    if (q.type === 'multiple') return (v || []).map((x) => q.options.find((o) => o.id === x)?.text).join(', ');
    if (q.type === 'truefalse') return v === true || v === 'true' ? 'True' : 'False';
    return String(v);
  };
  const correct = (q) => (q.type === 'single' ? q.options.find((o) => o.id === q.answer)?.text : q.type === 'multiple' ? q.answer.map((x) => q.options.find((o) => o.id === x)?.text).join(', ') : q.type === 'truefalse' ? (q.answer ? 'True' : 'False') : q.type === 'short' ? q.answer.join(' or ') : q.type === 'numeric' ? `${q.answer.value}${q.answer.tolerance ? ` (± ${q.answer.tolerance})` : ''}` : null);
  return (
    <div className="mx-auto max-w-3xl">
      <PageHead crumbs={[{ label: a.quiz.title, to: `/quizzes/${a.quiz.id}` }, { label: staff ? a.student.name : 'Result' }]} title={staff ? `${a.student.name}'s attempt` : 'Your result'} />
      <div className="card mb-6 flex flex-wrap items-center justify-between gap-4 p-5">
        <div><p className="label">Score</p><p className="font-display text-4xl">{a.needsMarking ? 'Being marked' : <>{a.score} / {a.maxScore} <span className="text-2xl"><Mark pct={pct} /></span></>}</p></div>
        <div className="text-sm text-ink/60">Submitted {fmtDateTime(a.submittedAt)}{!a.needsMarking && pct !== null && <p className={pct >= a.quiz.passMark ? 'font-semibold text-moss-700' : 'font-semibold text-clay-600'}>{pct >= a.quiz.passMark ? 'Passed' : 'Below the pass mark'} ({a.quiz.passMark}%)</p>}</div>
      </div>
      {!a.reveal && <div className="mb-4"><Alert kind="info">{a.quiz.showAnswers === 'never' ? 'Correct answers are not shown for this one.' : `Correct answers appear after it closes${a.quiz.closesAt ? ` on ${fmtDateTime(a.quiz.closesAt)}` : ''}.`}</Alert></div>}
      <div className="space-y-4">
        {a.questions.map((q, i) => {
          const m = a.marks?.[q.id];
          const right = m !== undefined && m >= q.points;
          return (
            <section key={q.id} className={`card p-5 ${a.reveal && m !== undefined ? (right ? 'border-moss-500/40' : 'border-clay-500/40') : ''}`}>
              <div className="mb-2 flex justify-between text-xs font-bold tracking-wider text-ink/50"><span>QUESTION {i + 1}</span><span>{m === undefined ? (q.type === 'essay' ? 'TO BE MARKED' : '') : `${m} / ${q.points}`}</span></div>
              <Markdown text={q.prompt} className="mb-3" />
              <p className="text-sm"><span className="font-semibold">{staff ? 'Answer' : 'Your answer'}:</span> {q.type === 'essay' ? '' : fmtAnswer(q, a.answers[q.id])}</p>
              {q.type === 'essay' && <div className="mt-2 whitespace-pre-wrap rounded-xl bg-paper p-3 text-sm">{a.answers[q.id] || 'No answer'}</div>}
              {a.reveal && correct(q) && <p className="mt-1 text-sm text-moss-700"><span className="font-semibold">Correct answer:</span> {correct(q)}</p>}
              {a.reveal && q.explanation && <p className="mt-1 text-sm text-ink/60">{q.explanation}</p>}
              {staff && (q.type === 'essay' || q.type === 'short') && (
                <Field label={`Mark (out of ${q.points})`} className="mt-3 max-w-[200px]"><input className="input" type="number" step="0.5" min="0" max={q.points} value={marks[q.id] ?? m ?? ''} onChange={(e) => setMarks({ ...marks, [q.id]: e.target.value })} /></Field>
              )}
            </section>
          );
        })}
      </div>
      {staff && <div className="mt-6 space-y-3">{act.view}<button className="btn-primary w-full" disabled={act.busy || !Object.keys(marks).length} onClick={saveMarks}>Save marks</button></div>}
      {!staff && <Link className="btn-ghost mt-6" to={`/quizzes/${a.quiz.id}`}>Back</Link>}
    </div>
  );
}

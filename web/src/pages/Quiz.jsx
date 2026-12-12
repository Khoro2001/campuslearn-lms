import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import Markdown from '../md';
import { Alert, Bar, KindChip, Loader, Mark, PageHead, fmtDateTime, useAction, useLoad } from '../ui';

export default function Quiz() {
  const { id } = useParams();
  const nav = useNavigate();
  const state = useLoad('getQuiz', { id }, [id]);
  const act = useAction();
  const start = () => act.run(async () => { const r = await api('startAttempt', { quizId: id }); nav(`/attempts/${r.id}`); });
  const del = (q) => window.confirm('Delete this quiz?') && act.run(async () => { await api('deleteQuiz', { id: q.id }); nav(`/courses/${q.courseId}/quizzes`); });
  return (
    <Loader state={state}>{(q) => {
      const used = q.attempts?.length || 0;
      const open = q.attempts?.find((a) => !a.submittedAt && new Date(a.deadlineAt) > new Date());
      return (
        <>
          <PageHead crumbs={[{ label: 'Course', to: `/courses/${q.courseId}/quizzes` }, { label: q.kind === 'quiz' ? 'Quiz' : 'Test' }]} title={q.title}>
            {q.manages && <><Link to={`/quizzes/${q.id}/edit`} className="btn-ghost">Edit</Link><button className="btn-danger" onClick={() => del(q)}>Delete</button></>}
          </PageHead>
          <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-ink/70">
            <KindChip kind={q.kind} /><span>{q.questionCount} questions · {q.totalPoints} points</span>
            <span>{q.timeLimitMin ? `${q.timeLimitMin}-minute time limit` : 'No time limit'}</span>
            <span>{q.attemptsAllowed} attempt{q.attemptsAllowed > 1 ? 's' : ''}</span><span>{q.weight}% of the course mark · pass mark {q.passMark}%</span>
          </div>
          <div className="mb-4">{act.view}</div>
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="card p-6">
              <p className="text-sm"><b>Opens:</b> {q.opensAt ? fmtDateTime(q.opensAt) : 'now'} · <b>Closes:</b> {q.closesAt ? fmtDateTime(q.closesAt) : 'no closing date'}</p>
              {q.description && <Markdown text={q.description} className="mt-4" />}
              {!q.manages && <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-ink/70">
                {q.timeLimitMin && <li>The timer starts when you press Start and keeps running if you leave the page. When time is up, your saved answers are submitted.</li>}
                <li>Your answers are saved as you go.</li>
                <li>{q.showAnswers === 'immediately' ? 'You will see the correct answers straight after submitting.' : q.showAnswers === 'after_close' ? 'Correct answers are shown after it closes.' : 'Correct answers are not shown.'}</li>
              </ul>}
            </div>
            {q.manages ? <Results quiz={q} /> : (
              <aside className="card space-y-4 p-5">
                {q.state === 'upcoming' && <Alert kind="info">Opens {fmtDateTime(q.opensAt)}.</Alert>}
                {q.state === 'closed' && <Alert kind="info">This has closed.</Alert>}
                {q.state === 'open' && (open ? <button className="btn-primary w-full py-3" onClick={() => nav(`/attempts/${open.id}`)}>Continue attempt</button>
                  : used < q.attemptsAllowed ? <button className="btn-primary w-full py-3" disabled={act.busy} onClick={start}>{used ? 'Start another attempt' : `Start ${q.kind}`}</button>
                    : <Alert kind="info">You have used all your attempts.</Alert>)}
                <div>
                  <h2 className="label">Your attempts ({used} of {q.attemptsAllowed})</h2>
                  {!used && <p className="text-sm text-ink/50">None yet.</p>}
                  <ul className="divide-y divide-ink/10">
                    {q.attempts.map((a, i) => (
                      <li key={a.id}><Link to={`/attempts/${a.id}`} className="flex items-center justify-between py-2.5 text-sm hover:opacity-80">
                        <span>Attempt {i + 1} · {fmtDateTime(a.startedAt)}</span>
                        {a.submittedAt ? (a.needsMarking ? <span className="chip bg-sun-100 text-sun-600">being marked</span> : <Mark pct={Math.round((a.score / a.maxScore) * 1000) / 10} />) : <span className="chip bg-sun-100 text-sun-600">in progress</span>}
                      </Link></li>
                    ))}
                  </ul>
                </div>
              </aside>
            )}
          </div>
        </>
      );
    }}</Loader>
  );
}

function Results({ quiz }) {
  const state = useLoad('quizResults', { quizId: quiz.id }, [quiz.id]);
  return (
    <Loader state={state}>{(r) => (
      <aside className="space-y-4">
        <div className="card grid grid-cols-2 gap-3 p-5 text-sm">
          <div><p className="label">Attempts</p><p className="font-display text-2xl">{r.summary.attempts}</p></div>
          <div><p className="label">Average</p><p className="font-display text-2xl"><Mark pct={r.summary.average} /></p></div>
          <div><p className="label">Pass rate</p><p className="font-display text-2xl">{r.summary.passRate ?? '—'}{r.summary.passRate !== null && '%'}</p></div>
          <div><p className="label">To mark</p><p className="font-display text-2xl">{r.summary.toMark}</p></div>
        </div>
        <div className="card p-5">
          <h3 className="label">How each question went</h3>
          <ul className="space-y-3">{r.items.map((i) => (
            <li key={i.id} className="text-sm"><div className="flex justify-between gap-2"><span className="line-clamp-1">Q{i.position}. {i.prompt.replace(/[`*#]/g, '')}</span><span className="shrink-0 font-semibold">{i.correctRate === null ? '—' : `${i.correctRate}%`}</span></div><Bar value={i.correctRate} tone={i.correctRate !== null && i.correctRate < 50 ? 'clay' : 'moss'} /></li>
          ))}</ul>
        </div>
        <div className="card overflow-hidden">
          <h3 className="label px-5 pt-4">Attempts</h3>
          <ul className="max-h-96 divide-y divide-ink/10 overflow-y-auto">{r.attempts.map((a) => (
            <li key={a.id}><Link to={`/attempts/${a.id}`} className="flex items-center justify-between px-5 py-2.5 text-sm hover:bg-ink/[0.02]">
              <span><span className="font-semibold">{a.student.name}</span><span className="block text-xs text-ink/50">{fmtDateTime(a.submittedAt)} · {a.minutes} min</span></span>
              {a.needsMarking ? <span className="chip bg-clay-100 text-clay-600">mark essay</span> : <span>{a.score}/{a.maxScore}</span>}
            </Link></li>
          ))}</ul>
        </div>
      </aside>
    )}</Loader>
  );
}

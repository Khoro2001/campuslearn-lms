import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { Alert, Field, PageHead, Spinner, fromLocalInput, toLocalInput, useAction } from '../ui';

const TYPES = [['single', 'Multiple choice (one answer)'], ['multiple', 'Multiple choice (several answers)'], ['truefalse', 'True or false'], ['short', 'Short answer'], ['numeric', 'Number'], ['essay', 'Essay (marked by you)']];
const blank = (type = 'single') => ({ key: Math.random(), type, prompt: '', points: 1, explanation: '', options: [{ id: 'a', text: '' }, { id: 'b', text: '' }], answer: type === 'multiple' ? [] : type === 'truefalse' ? true : type === 'numeric' ? { value: '', tolerance: 0 } : type === 'short' ? '' : 'a' });

export default function QuizBuilder() {
  const { id, courseId } = useParams();
  const nav = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [locked, setLocked] = useState(false);
  const act = useAction();

  useEffect(() => {
    if (!id) {
      setQuiz({ courseId: Number(courseId), title: '', description: '', kind: 'quiz', timeLimitMin: 20, attemptsAllowed: 1, opensAt: '', closesAt: '', shuffleQuestions: true, showAnswers: 'after_close', weight: 10, passMark: 50, published: false, questions: [blank()] });
      return;
    }
    Promise.all([api('getQuiz', { id }), api('quizResults', { quizId: id })]).then(([q, r]) => {
      setLocked(r.summary.attempts > 0);
      setQuiz({ ...q, opensAt: toLocalInput(q.opensAt), closesAt: toLocalInput(q.closesAt), timeLimitMin: q.timeLimitMin || '', questions: q.questions.map((x) => ({ ...x, key: x.id, options: x.options || [{ id: 'a', text: '' }, { id: 'b', text: '' }], answer: x.type === 'short' ? (x.answer || []).join(' | ') : x.answer })) });
    }).catch((e) => act.setMsg({ kind: 'error', text: e.message }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, courseId]);

  if (!quiz) return act.view || <Spinner />;
  const set = (k) => (e) => setQuiz({ ...quiz, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const setQ = (i, patch) => setQuiz({ ...quiz, questions: quiz.questions.map((q, j) => (j === i ? { ...q, ...patch } : q)) });
  const moveQ = (i, d) => { const qs = [...quiz.questions]; const j = i + d; if (j < 0 || j >= qs.length) return; [qs[i], qs[j]] = [qs[j], qs[i]]; setQuiz({ ...quiz, questions: qs }); };
  const total = quiz.questions.reduce((t, q) => t + Number(q.points || 0), 0);

  const save = (publish) => act.run(async () => {
    const body = {
      ...quiz, published: publish ?? quiz.published, timeLimitMin: quiz.timeLimitMin || null, opensAt: fromLocalInput(quiz.opensAt), closesAt: fromLocalInput(quiz.closesAt),
      questions: quiz.questions.map(({ key, id: qid, quizId, position, ...q }) => ({ ...q, points: Number(q.points), answer: q.type === 'short' ? String(q.answer).split('|').map((s) => s.trim()).filter(Boolean) : q.type === 'numeric' ? { value: Number(q.answer.value), tolerance: Number(q.answer.tolerance || 0) } : q.answer }))
    };
    const saved = await api('saveQuiz', { courseId: quiz.courseId, id: quiz.id, ...body });
    nav(`/quizzes/${saved.id}`);
  });

  return (
    <div className="mx-auto max-w-4xl">
      <PageHead crumbs={[{ label: 'Course', to: `/courses/${quiz.courseId}/quizzes` }, { label: quiz.id ? 'Edit' : 'New' }]} title={quiz.id ? `Edit ${quiz.kind}` : 'New quiz or test'} />
      {locked && <div className="mb-4"><Alert kind="warn">Students have already attempted this, so its questions are locked. You can still change the title, dates, attempts and other settings.</Alert></div>}
      <section className="card grid gap-4 p-5 sm:grid-cols-3">
        <Field label="Title" className="sm:col-span-2"><input className="input" required value={quiz.title} onChange={set('title')} /></Field>
        <Field label="Kind"><select className="input" value={quiz.kind} onChange={set('kind')}><option value="quiz">Quiz</option><option value="test">Test</option><option value="exam">Exam</option></select></Field>
        <Field label="Opens"><input className="input" type="datetime-local" value={quiz.opensAt} onChange={set('opensAt')} /></Field>
        <Field label="Closes"><input className="input" type="datetime-local" value={quiz.closesAt} onChange={set('closesAt')} /></Field>
        <Field label="Time limit (minutes)" hint="Empty for no limit."><input className="input" type="number" min="1" value={quiz.timeLimitMin} onChange={set('timeLimitMin')} /></Field>
        <Field label="Attempts allowed"><input className="input" type="number" min="1" max="20" value={quiz.attemptsAllowed} onChange={set('attemptsAllowed')} /></Field>
        <Field label="Weight in the course mark (%)"><input className="input" type="number" min="0" max="100" step="0.5" value={quiz.weight} onChange={set('weight')} /></Field>
        <Field label="Pass mark (%)"><input className="input" type="number" min="0" max="100" value={quiz.passMark} onChange={set('passMark')} /></Field>
        <Field label="Show correct answers"><select className="input" value={quiz.showAnswers} onChange={set('showAnswers')}><option value="immediately">Straight after submitting</option><option value="after_close">After it closes</option><option value="never">Never</option></select></Field>
        <label className="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" checked={quiz.shuffleQuestions} onChange={set('shuffleQuestions')} /> Shuffle questions for each student</label>
        <Field label="Instructions for students (Markdown)" className="sm:col-span-3"><textarea className="input" rows="3" value={quiz.description || ''} onChange={set('description')} /></Field>
      </section>

      <h2 className="mb-3 mt-8 font-display text-2xl">Questions <span className="text-base text-ink/50">({quiz.questions.length} · {total} points)</span></h2>
      <fieldset disabled={locked} className="space-y-4">
        {quiz.questions.map((q, i) => (
          <section key={q.key} className="card space-y-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-lg">Question {i + 1}</span>
              <span className="flex flex-wrap gap-1">
                <select className="input w-auto py-1.5 text-xs" value={q.type} onChange={(e) => setQ(i, { ...blank(e.target.value), key: q.key, prompt: q.prompt, points: q.points })}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                <input className="input w-20 py-1.5 text-xs" type="number" min="0.5" step="0.5" value={q.points} onChange={(e) => setQ(i, { points: e.target.value })} aria-label="Points" />
                <button type="button" className="btn-ghost btn-sm" onClick={() => moveQ(i, -1)}>↑</button>
                <button type="button" className="btn-ghost btn-sm" onClick={() => moveQ(i, 1)}>↓</button>
                <button type="button" className="btn-danger btn-sm" onClick={() => setQuiz({ ...quiz, questions: quiz.questions.filter((_, j) => j !== i) })}>Remove</button>
              </span>
            </div>
            <textarea className="input" rows="2" placeholder="Question (Markdown and `code` work)" value={q.prompt} onChange={(e) => setQ(i, { prompt: e.target.value })} />
            {(q.type === 'single' || q.type === 'multiple') && (
              <div className="space-y-2">
                <p className="text-xs text-ink/50">{q.type === 'single' ? 'Select the correct option.' : 'Tick every correct option. Partial marks; a wrong tick cancels a right one.'}</p>
                {q.options.map((o, oi) => (
                  <div key={o.id} className="flex items-center gap-2">
                    {q.type === 'single'
                      ? <input type="radio" name={`ans${q.key}`} checked={q.answer === o.id} onChange={() => setQ(i, { answer: o.id })} />
                      : <input type="checkbox" checked={(q.answer || []).includes(o.id)} onChange={(e) => setQ(i, { answer: e.target.checked ? [...(q.answer || []), o.id] : q.answer.filter((x) => x !== o.id) })} />}
                    <input className="input" placeholder={`Option ${oi + 1}`} value={o.text} onChange={(e) => setQ(i, { options: q.options.map((x) => (x.id === o.id ? { ...x, text: e.target.value } : x)) })} />
                    {q.options.length > 2 && <button type="button" className="btn-ghost btn-sm" onClick={() => setQ(i, { options: q.options.filter((x) => x.id !== o.id), answer: Array.isArray(q.answer) ? q.answer.filter((x) => x !== o.id) : q.answer })}>✕</button>}
                  </div>
                ))}
                {q.options.length < 6 && <button type="button" className="link text-sm" onClick={() => setQ(i, { options: [...q.options, { id: 'abcdef'.split('').find((c) => !q.options.some((o) => o.id === c)), text: '' }] })}>+ Add option</button>}
              </div>
            )}
            {q.type === 'truefalse' && <div className="flex gap-4 text-sm">{[true, false].map((v) => <label key={String(v)} className="flex items-center gap-2"><input type="radio" checked={q.answer === v} onChange={() => setQ(i, { answer: v })} /> {v ? 'True' : 'False'}</label>)}</div>}
            {q.type === 'short' && <Field label="Accepted answers" hint="Separate alternatives with | . Capitals and extra spaces are ignored."><input className="input" value={q.answer} onChange={(e) => setQ(i, { answer: e.target.value })} placeholder="WHERE | where clause" /></Field>}
            {q.type === 'numeric' && <div className="grid grid-cols-2 gap-3"><Field label="Correct value"><input className="input" type="number" step="any" value={q.answer.value} onChange={(e) => setQ(i, { answer: { ...q.answer, value: e.target.value } })} /></Field><Field label="Allowed difference (±)"><input className="input" type="number" step="any" min="0" value={q.answer.tolerance} onChange={(e) => setQ(i, { answer: { ...q.answer, tolerance: e.target.value } })} /></Field></div>}
            {q.type === 'essay' && <p className="text-sm text-ink/60">Students write an answer; you mark it from the results page.</p>}
            {q.type !== 'essay' && <input className="input text-sm" placeholder="Explanation shown with the answer (optional)" value={q.explanation || ''} onChange={(e) => setQ(i, { explanation: e.target.value })} />}
          </section>
        ))}
        <div className="flex flex-wrap gap-2">{TYPES.map(([v, l]) => <button key={v} type="button" className="btn-ghost btn-sm" onClick={() => setQuiz({ ...quiz, questions: [...quiz.questions, blank(v)] })}>+ {l}</button>)}</div>
      </fieldset>
      <div className="sticky bottom-0 mt-8 flex flex-wrap items-center justify-end gap-2 border-t border-ink/10 bg-paper/95 py-4 backdrop-blur">
        <div className="mr-auto">{act.view}</div>
        <button className="btn-ghost" disabled={act.busy} onClick={() => save(false)}>Save as hidden draft</button>
        <button className="btn-primary" disabled={act.busy} onClick={() => save(true)}>Save and publish</button>
      </div>
    </div>
  );
}

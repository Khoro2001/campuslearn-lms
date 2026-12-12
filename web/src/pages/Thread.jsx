import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import Markdown from '../md';
import { Alert, Loader, PageHead, fmtDateTime, useAction, useLoad } from '../ui';

export default function Thread() {
  const { id } = useParams();
  const nav = useNavigate();
  const state = useLoad('getThread', { id }, [id]);
  const [body, setBody] = useState('');
  const act = useAction();
  const reply = (e) => { e.preventDefault(); act.run(async () => { await api('reply', { threadId: id, body }); setBody(''); state.reload(); }); };
  const mod = (patch) => act.run(async () => { await api('moderateThread', { id, ...patch }); state.reload(); });
  return (
    <Loader state={state}>{(t) => (
      <div className="mx-auto max-w-3xl">
        <PageHead crumbs={[{ label: 'Discussions', to: `/courses/${t.courseId}/discussions` }, { label: 'Thread' }]} title={t.title}>
          {t.manages && <>
            <button className="btn-ghost btn-sm" onClick={() => mod({ pinned: !t.pinned })}>{t.pinned ? 'Unpin' : 'Pin'}</button>
            <button className="btn-ghost btn-sm" onClick={() => mod({ locked: !t.locked })}>{t.locked ? 'Unlock' : 'Lock'}</button>
          </>}
          {(t.manages || t.posts.length === 0) && <button className="btn-danger btn-sm" onClick={() => window.confirm('Delete this discussion?') && act.run(async () => { await api('deleteThread', { id }); nav(`/courses/${t.courseId}/discussions`); })}>Delete</button>}
        </PageHead>
        {act.view}
        <article className="card mt-4 p-5">
          <p className="mb-2 text-xs font-semibold text-ink/50">{t.author.name}{t.author.role !== 'student' ? ' · staff' : ''} · {fmtDateTime(t.createdAt)}</p>
          <Markdown text={t.body} />
        </article>
        <div className="mt-4 space-y-3">
          {t.posts.map((p) => (
            <article key={p.id} className={`card p-5 ${p.isAnswer ? 'border-moss-500 bg-moss-50/50' : ''}`}>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-ink/50">
                <span>{p.author.name}{p.author.role !== 'student' ? ' · staff' : ''} · {fmtDateTime(p.createdAt)}{p.isAnswer && <span className="chip ml-2 bg-moss-500 text-white">Answer</span>}</span>
                <span className="flex gap-3">
                  {t.manages && <button className="link" onClick={() => act.run(async () => { await api('markAnswer', { postId: p.id, isAnswer: !p.isAnswer }); state.reload(); })}>{p.isAnswer ? 'Unmark answer' : 'Mark as answer'}</button>}
                  {p.canDelete && <button className="link text-clay-600" onClick={() => window.confirm('Delete this reply?') && act.run(async () => { await api('deletePost', { id: p.id }); state.reload(); })}>Delete</button>}
                </span>
              </div>
              <Markdown text={p.body} className="text-sm" />
            </article>
          ))}
        </div>
        {t.locked && !t.manages ? <div className="mt-4"><Alert kind="info">This discussion is locked.</Alert></div> : (
          <form onSubmit={reply} className="card mt-4 space-y-3 p-5">
            <textarea className="input" rows="4" required placeholder="Write a reply (Markdown)" value={body} onChange={(e) => setBody(e.target.value)} />
            <button className="btn-primary" disabled={act.busy}>Reply</button>
          </form>
        )}
      </div>
    )}</Loader>
  );
}

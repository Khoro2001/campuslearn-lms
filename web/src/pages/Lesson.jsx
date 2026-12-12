import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import Markdown from '../md';
import { KindChip, Loader, PageHead, useAction, useLoad } from '../ui';
import { LessonForm } from './Course';

function embedUrl(url) {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}

export default function Lesson() {
  const { id } = useParams();
  const nav = useNavigate();
  const state = useLoad('getLesson', { id }, [id]);
  const course = useLoad('getCourse', { id: state.data?.courseId }, [state.data?.courseId]);
  const [editing, setEditing] = useState(false);
  const act = useAction();
  const toggle = (l) => act.run(async () => { await api('setLessonDone', { id: l.id, done: !l.done }); await state.reload(); if (!l.done && l.next) nav(`/lessons/${l.next.id}`); });
  return (
    <Loader state={state}>{(l) => (
      <div className="mx-auto max-w-3xl">
        <PageHead crumbs={[{ label: 'Courses', to: '/courses' }, { label: course.data?.code || 'Course', to: `/courses/${l.courseId}` }, { label: l.module.title }]} title="">
          {l.manages && course.data && <button className="btn-ghost" onClick={() => setEditing(true)}>Edit lesson</button>}
        </PageHead>
        <div className="mb-4 flex items-center gap-3 text-sm text-ink/60"><KindChip kind={l.kind} /><span>{l.durationMin} minutes</span>{l.done && <span className="chip bg-moss-500 text-white">Completed</span>}</div>
        {l.videoUrl && embedUrl(l.videoUrl) && (
          <div className="mb-6 aspect-video overflow-hidden rounded-2xl bg-black"><iframe className="h-full w-full" src={embedUrl(l.videoUrl)} title={l.title} allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen /></div>
        )}
        <article className="card p-6 sm:p-10"><Markdown text={l.content} /></article>
        {l.resources?.length > 0 && (
          <section className="card mt-4 p-5">
            <h2 className="label">Further reading</h2>
            <ul className="space-y-1">{l.resources.map((r) => <li key={r.url}><a className="link" href={r.url} target="_blank" rel="noreferrer noopener">{r.label} ↗</a></li>)}</ul>
          </section>
        )}
        <div className="mt-4">{act.view}</div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          {l.prev ? <Link className="btn-ghost" to={`/lessons/${l.prev.id}`}>← {l.prev.title}</Link> : <span />}
          {!l.manages && <button className="btn-primary" disabled={act.busy} onClick={() => toggle(l)}>{l.done ? 'Mark as not done' : l.next ? 'Mark done and continue →' : 'Mark as done'}</button>}
          {l.next ? <Link className="btn-ghost" to={`/lessons/${l.next.id}`}>{l.next.title} →</Link> : <Link className="btn-ghost" to={`/courses/${l.courseId}`}>Back to the course</Link>}
        </div>
        {editing && <LessonForm course={course.data} lesson={l} onClose={() => setEditing(false)} onSaved={(s) => (s ? state.reload() : nav(`/courses/${l.courseId}`))} />}
      </div>
    )}</Loader>
  );
}

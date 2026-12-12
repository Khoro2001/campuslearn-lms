import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { Bar, Empty, Loader, PageHead, useAction, useLoad } from '../ui';

export default function Catalogue() {
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [dept, setDept] = useState('');
  const state = useLoad('catalogue', {}, []);
  const act = useAction();
  const enrol = (c) => act.run(async () => { const r = await api('enrol', { courseId: c.id }); state.reload(); return r; }, (r) => r.message);
  return (
    <>
      <PageHead title="Course catalogue" eyebrow="Open for enrolment" />
      <Loader state={state}>{(list) => {
        const depts = [...new Set(list.map((c) => c.department))].sort();
        const shown = list.filter((c) => (!dept || c.department === dept) && `${c.code} ${c.title} ${c.summary} ${c.lecturer}`.toLowerCase().includes(q.toLowerCase()));
        return (
          <>
            <div className="mb-4 flex flex-wrap gap-2">
              <input className="input max-w-xs" placeholder="Search courses" value={q} onChange={(e) => setQ(e.target.value)} />
              <select className="input w-auto" value={dept} onChange={(e) => setDept(e.target.value)}><option value="">All departments</option>{depts.map((d) => <option key={d}>{d}</option>)}</select>
            </div>
            <div className="mb-4">{act.view}</div>
            {!shown.length && <Empty title="No courses match" />}
            <div className="grid gap-4 md:grid-cols-2">
              {shown.map((c) => (
                <article key={c.id} className="card flex flex-col p-5">
                  <p className="text-xs font-bold tracking-wider text-moss-700">{c.code} · {c.credits} credits · {c.term}</p>
                  <h2 className="mt-1 font-display text-xl leading-snug">{c.title}</h2>
                  <p className="mt-2 flex-1 text-sm text-ink/70">{c.summary}</p>
                  <p className="mt-3 text-xs text-ink/50">{c.lecturer} · {c.schedule}</p>
                  {c.capacity && <div className="mt-3 flex items-center gap-3 text-xs text-ink/60"><span className="w-28">{c.enrolledCount} / {c.capacity} seats</span><Bar value={(c.enrolledCount / c.capacity) * 100} tone={c.full ? 'clay' : 'moss'} /></div>}
                  <div className="mt-4 flex gap-2">
                    {c.isEnrolled ? <Link to={`/courses/${c.id}`} className="btn-ghost flex-1">Open course</Link>
                      : user.role === 'student' ? <button className="btn-primary flex-1" disabled={act.busy || c.full || !c.enrolmentOpen} onClick={() => enrol(c)}>{c.full ? 'Full' : c.enrolmentOpen ? 'Enrol' : 'Enrolment closed'}</button>
                      : <Link to={`/courses/${c.id}`} className="btn-ghost flex-1">View</Link>}
                  </div>
                </article>
              ))}
            </div>
          </>
        );
      }}</Loader>
    </>
  );
}

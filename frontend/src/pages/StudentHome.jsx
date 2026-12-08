import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { Alert, Capacity, Empty, Spinner, Stat, Tabs } from '../ui';
import CourseDetail from './CourseDetail';

export default function StudentHome({ user }) {
  const [tab, setTab] = useState('mine');
  const [mine, setMine] = useState(null);
  const [all, setAll] = useState(null);
  const [open, setOpen] = useState(null);
  const [msg, setMsg] = useState({});
  const [query, setQuery] = useState('');
  const [dept, setDept] = useState('All');

  const refresh = useCallback(() => {
    api.mine().then(setMine);
    api.courses().then(setAll);
  }, []);
  useEffect(refresh, [refresh]);

  const enrolledIds = useMemo(() => new Set((mine || []).filter((c) => c.enrolmentStatus === 'Active').map((c) => c.id)), [mine]);
  const departments = useMemo(() => ['All', ...new Set((all || []).map((c) => c.department))], [all]);
  const filtered = (all || []).filter((c) =>
    (dept === 'All' || c.department === dept) &&
    `${c.title} ${c.courseCode} ${c.lecturerName}`.toLowerCase().includes(query.toLowerCase()));

  async function run(action, id) {
    setMsg({});
    try {
      const r = await (action === 'enroll' ? api.enroll(id) : api.drop(id));
      setMsg({ ok: r.message });
      setOpen(null);
      refresh();
    } catch (e) {
      setMsg({ error: e.message });
    }
  }

  const active = (mine || []).filter((c) => c.enrolmentStatus === 'Active');
  const credits = active.reduce((s, c) => s + c.credits, 0);
  const withAtt = active.filter((c) => c.attendance != null);
  const avgAtt = withAtt.length ? Math.round(withAtt.reduce((s, c) => s + c.attendance, 0) / withAtt.length) : null;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold text-moss-700">Student</p>
        <h1 className="font-display text-4xl">Hello, {user.firstName}.</h1>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Enrolled courses" value={mine ? active.length : null} />
        <Stat label="Credits this term" value={mine ? credits : null} />
        <Stat label="Average attendance" value={avgAtt != null ? `${avgAtt}%` : '—'} />
        <Stat label="Topics to work through" value={mine ? active.reduce((s, c) => s + c.topicCount, 0) : null} />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={tab} onChange={setTab} tabs={[{ id: 'mine', label: 'My courses' }, { id: 'catalogue', label: 'Course catalogue' }]} />
        {tab === 'catalogue' && (
          <div className="flex gap-2">
            <input className="input sm:w-56" placeholder="Search courses" value={query} onChange={(e) => setQuery(e.target.value)} />
            <select className="input w-auto" value={dept} onChange={(e) => setDept(e.target.value)}>
              {departments.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
        )}
      </div>
      <Alert kind="ok">{msg.ok}</Alert>
      <Alert>{msg.error}</Alert>

      {tab === 'mine' && (!mine ? <Spinner /> : active.length === 0 ? (
        <Empty title="You are not enrolled in any courses yet" hint="Open the course catalogue to enrol." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {active.map((c) => (
            <article key={c.id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold tracking-wider text-moss-700">{c.courseCode}</p>
                  <h3 className="mt-1 font-display text-xl leading-snug">{c.title}</h3>
                  <p className="mt-1 text-sm text-ink/60">{c.lecturerName} · {c.schedule}</p>
                </div>
                {c.letterGrade && <span className="rounded-xl bg-moss-50 px-3 py-1.5 font-display text-xl text-moss-700">{c.letterGrade}</span>}
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center text-sm">
                <div className="rounded-xl bg-paper py-2"><p className="font-semibold">{c.attendance != null ? `${c.attendance}%` : '—'}</p><p className="text-xs text-ink/50">attendance</p></div>
                <div className="rounded-xl bg-paper py-2"><p className="font-semibold">{c.topicCount}</p><p className="text-xs text-ink/50">topics</p></div>
                <div className="rounded-xl bg-paper py-2"><p className="font-semibold">{c.credits}</p><p className="text-xs text-ink/50">credits</p></div>
              </div>
              <div className="mt-5 flex gap-2">
                <button className="btn-primary flex-1" onClick={() => setOpen(c.id)}>Open course</button>
                <button className="btn-danger" onClick={() => run('drop', c.id)}>Drop</button>
              </div>
            </article>
          ))}
        </div>
      ))}

      {tab === 'catalogue' && (!all ? <Spinner /> : filtered.length === 0 ? <Empty title="No courses match your search" /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => {
            const enrolled = enrolledIds.has(c.id);
            const full = c.maxStudents && c.enrolledCount >= c.maxStudents;
            return (
              <article key={c.id} className="card flex flex-col p-5">
                <p className="text-xs font-bold tracking-wider text-moss-700">{c.courseCode} · {c.level}</p>
                <h3 className="mt-1 font-display text-lg leading-snug">{c.title}</h3>
                <p className="mt-2 line-clamp-3 flex-1 text-sm text-ink/70">{c.description}</p>
                <p className="mt-3 text-xs text-ink/50">{c.lecturerName} · {c.credits} credits</p>
                <div className="mt-3"><Capacity enrolled={c.enrolledCount} max={c.maxStudents} /></div>
                <div className="mt-4 flex gap-2">
                  <button className="btn-ghost flex-1" onClick={() => setOpen(c.id)}>Details</button>
                  {enrolled ? <span className="btn flex-1 bg-moss-50 text-moss-700">Enrolled ✓</span>
                    : <button className="btn-primary flex-1" disabled={full} onClick={() => run('enroll', c.id)}>{full ? 'Full' : 'Enrol'}</button>}
                </div>
              </article>
            );
          })}
        </div>
      ))}

      {open && (
        <CourseDetail id={open} onClose={() => setOpen(null)} actions={(c) => enrolledIds.has(c.id)
          ? <button className="btn-danger" onClick={() => run('drop', c.id)}>Drop this course</button>
          : <button className="btn-primary" onClick={() => run('enroll', c.id)}>Enrol in {c.courseCode}</button>} />
      )}
    </div>
  );
}

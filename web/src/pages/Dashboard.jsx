import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth';
import { Bar, Empty, KindChip, Loader, Mark, PageHead, Stat, fmtDateTime, relative, useLoad } from '../ui';

const itemLink = (t) => (t.type === 'assignment' ? `/assignments/${t.id}` : `/quizzes/${t.id}`);

export default function Dashboard() {
  const { user } = useAuth();
  if (user.role === 'student') return <StudentDash />;
  if (user.role === 'lecturer') return <LecturerDash />;
  return <AdminDash />;
}

function Announcements({ items }) {
  return (
    <section className="card p-5">
      <h2 className="mb-3 font-display text-xl">Announcements</h2>
      {!items.length && <p className="text-sm text-ink/50">Nothing new.</p>}
      <ul className="space-y-4">
        {items.map((a) => (
          <li key={a.id}>
            <p className="text-xs font-semibold text-moss-700">{a.course} · {relative(a.createdAt)}{a.pinned ? ' · pinned' : ''}</p>
            <p className="font-semibold">{a.title}</p>
            <p className="line-clamp-2 text-sm text-ink/70">{a.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Upcoming({ items }) {
  return (
    <section className="card p-5">
      <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-xl">Next three weeks</h2><Link to="/calendar" className="link text-sm">Calendar</Link></div>
      {!items.length && <p className="text-sm text-ink/50">No deadlines coming up.</p>}
      <ul className="divide-y divide-ink/10">
        {items.map((e, i) => (
          <li key={i} className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <span className="min-w-0"><span className="block truncate font-semibold">{e.title}</span><span className="text-xs text-ink/50">{e.course}</span></span>
            <span className="shrink-0 text-right text-xs text-ink/60">{fmtDateTime(e.at)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function StudentDash() {
  const { user } = useAuth();
  const state = useLoad('studentDashboard', {}, []);
  return (
    <Loader state={state}>{(d) => (
      <>
        <PageHead eyebrow={new Date().toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' })} title={`Hello, ${user.firstName}.`} />
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-6">
            <section className="card p-5">
              <h2 className="mb-3 font-display text-xl">To do</h2>
              {!d.todo.length && <p className="text-sm text-ink/50">You are up to date.</p>}
              <ul className="divide-y divide-ink/10">
                {d.todo.map((t) => (
                  <li key={`${t.type}${t.id}`}>
                    <Link to={itemLink(t)} className="flex items-center justify-between gap-3 py-3 hover:opacity-80">
                      <span className="flex min-w-0 items-center gap-3"><KindChip kind={t.type} /><span className="min-w-0"><span className="block truncate font-semibold">{t.title}</span><span className="text-xs text-ink/50">{t.course}</span></span></span>
                      <span className={`shrink-0 text-xs font-semibold ${t.overdue ? 'text-clay-600' : 'text-ink/60'}`}>{t.due ? (t.overdue ? `overdue · ${relative(t.due)}` : `due ${relative(t.due)}`) : 'no deadline'}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className="mb-3 font-display text-xl">My courses</h2>
              {!d.courses.length && <Empty title="You are not enrolled in any courses" hint="Find a course in the catalogue."><Link to="/catalogue" className="btn-primary">Course catalogue</Link></Empty>}
              <div className="grid gap-4 sm:grid-cols-2">
                {d.courses.map((c) => (
                  <Link key={c.id} to={`/courses/${c.id}`} className="card block p-5 transition hover:border-moss-500">
                    <p className="text-xs font-bold tracking-wider text-moss-700">{c.code}</p>
                    <p className="mt-1 font-display text-lg leading-snug">{c.title}</p>
                    <p className="mt-1 text-xs text-ink/50">{c.lecturer}</p>
                    <div className="mt-4 flex items-center gap-3 text-xs"><span className="w-24 text-ink/60">{c.progress}% of lessons</span><Bar value={c.progress} /></div>
                    <p className="mt-3 text-sm">Course mark so far: <Mark pct={c.grade} /></p>
                  </Link>
                ))}
              </div>
            </section>
            {d.recentGrades.length > 0 && (
              <section className="card p-5">
                <h2 className="mb-3 font-display text-xl">Recent marks</h2>
                <ul className="divide-y divide-ink/10">
                  {d.recentGrades.map((g) => (
                    <li key={`${g.courseId}${g.key}`} className="flex items-center justify-between py-2.5 text-sm"><span><span className="font-semibold">{g.title}</span> <span className="text-ink/50">· {g.course}</span></span><Mark pct={g.pct} /></li>
                  ))}
                </ul>
              </section>
            )}
          </div>
          <div className="space-y-6"><Upcoming items={d.upcoming} /><Announcements items={d.announcements} /></div>
        </div>
      </>
    )}</Loader>
  );
}

function LecturerDash() {
  const { user } = useAuth();
  const state = useLoad('lecturerDashboard', {}, []);
  return (
    <Loader state={state}>{(d) => (
      <>
        <PageHead eyebrow="Lecturer" title={`Good day, ${user.title ? user.title + ' ' : ''}${user.lastName}.`}><Link to="/courses" className="btn-primary">My courses</Link></PageHead>
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Courses" value={d.courses.filter((c) => c.status !== 'archived').length} />
          <Stat label="Students" value={d.courses.reduce((t, c) => t + c.enrolledCount, 0)} />
          <Stat label="Waiting to be marked" value={d.toMark.reduce((t, x) => t + x.count, 0)} tone={d.toMark.length ? 'warn' : null} />
          <Stat label="Students at risk" value={d.atRisk.length} tone={d.atRisk.length ? 'warn' : null} />
        </div>
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-6">
            <section className="card p-5">
              <h2 className="mb-3 font-display text-xl">Marking queue</h2>
              {!d.toMark.length && <p className="text-sm text-ink/50">Nothing waiting. Well done.</p>}
              <ul className="divide-y divide-ink/10">
                {d.toMark.map((t) => (
                  <li key={`${t.type}${t.id}`}><Link to={itemLink(t)} className="flex items-center justify-between gap-3 py-3 hover:opacity-80">
                    <span className="flex min-w-0 items-center gap-3"><KindChip kind={t.type} /><span className="min-w-0"><span className="block truncate font-semibold">{t.title}</span><span className="text-xs text-ink/50">{t.course}</span></span></span>
                    <span className="chip bg-clay-100 text-clay-600">{t.count} to mark</span>
                  </Link></li>
                ))}
              </ul>
            </section>
            <section className="card p-5">
              <h2 className="mb-1 font-display text-xl">Students who may need help</h2>
              <p className="mb-3 text-sm text-ink/50">Low marks, missed deadlines, little progress or no recent activity.</p>
              {!d.atRisk.length && <p className="text-sm text-ink/50">No one flagged.</p>}
              <ul className="divide-y divide-ink/10">
                {d.atRisk.map((s) => (
                  <li key={`${s.courseId}-${s.student.id}`} className="py-3 text-sm">
                    <div className="flex items-center justify-between gap-3"><span className="font-semibold">{s.student.name} <span className="font-normal text-ink/50">· {s.course}</span></span><Mark pct={s.current} /></div>
                    <p className="text-xs text-clay-600">{s.reasons.join(' · ')}</p>
                    <a className="text-xs link" href={`mailto:${s.student.email}`}>Email {s.student.firstName}</a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <div className="space-y-6"><Upcoming items={d.upcoming} /><Announcements items={d.announcements} /></div>
        </div>
      </>
    )}</Loader>
  );
}

function AdminDash() {
  const state = useLoad('adminStats', {}, []);
  return (
    <Loader state={state}>{(s) => {
      const max = Math.max(1, ...s.byDepartment.map((d) => d.enrolments));
      return (
        <>
          <PageHead eyebrow="Administrator" title="Campus overview"><Link to="/admin/users" className="btn-ghost">People</Link><Link to="/admin/courses" className="btn-primary">Courses</Link></PageHead>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Students" value={s.users.students} note={`${s.users.activeThisWeek} people signed in this week`} />
            <Stat label="Lecturers" value={s.users.lecturers} note={`${s.users.inactive} accounts deactivated`} />
            <Stat label="Published courses" value={s.courses.published} note={`${s.courses.draft} draft · ${s.courses.archived} archived`} />
            <Stat label="Courses without a lecturer" value={s.courses.unassigned} tone={s.courses.unassigned ? 'warn' : null} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Active enrolments" value={s.activity.enrolments} />
            <Stat label="Submissions this week" value={s.activity.submissionsThisWeek} />
            <Stat label="Quiz and test attempts this week" value={s.activity.attemptsThisWeek} />
            <Stat label="Lessons completed this week" value={s.activity.lessonsCompletedThisWeek} />
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className="card p-5">
              <h2 className="mb-4 font-display text-xl">Enrolments by department</h2>
              <div className="space-y-3">
                {s.byDepartment.map((d) => (
                  <div key={d.department} className="grid grid-cols-[140px_1fr_auto] items-center gap-3 text-sm">
                    <span className="truncate">{d.department}</span>
                    <div className="h-3 rounded-full bg-ink/5"><div className="h-full rounded-full bg-moss-500" style={{ width: `${(d.enrolments / max) * 100}%` }} /></div>
                    <span className="font-semibold">{d.enrolments}</span>
                  </div>
                ))}
              </div>
            </section>
            <section className="card overflow-x-auto">
              <h2 className="p-5 pb-2 font-display text-xl">Course results so far</h2>
              <table className="w-full min-w-[420px] text-sm">
                <thead><tr><th className="th">Course</th><th className="th text-right">Students</th><th className="th text-right">Average</th><th className="th text-right">Passing</th></tr></thead>
                <tbody className="divide-y divide-ink/10">
                  {s.perCourse.map((c) => (
                    <tr key={c.id}><td className="td"><Link to={`/courses/${c.id}`} className="link">{c.code}</Link> <span className="text-ink/60">{c.title}</span></td><td className="td text-right">{c.students}</td><td className="td text-right"><Mark pct={c.average} /></td><td className="td text-right">{c.passRate === null ? '—' : `${c.passRate}%`}</td></tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>
        </>
      );
    }}</Loader>
  );
}

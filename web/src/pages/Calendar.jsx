import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { KindChip, Loader, PageHead, useLoad } from '../ui';

const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);

export default function Calendar() {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const from = new Date(month); from.setDate(from.getDate() - 7);
  const state = useLoad('calendar', { from: from.toISOString(), days: 45 }, [month.getTime()]);
  const days = useMemo(() => {
    const first = new Date(month); first.setDate(1 - ((first.getDay() + 6) % 7)); // Monday first
    return Array.from({ length: 42 }, (_, i) => { const d = new Date(first); d.setDate(first.getDate() + i); return d; });
  }, [month]);
  const key = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const today = key(new Date());
  return (
    <>
      <PageHead title="Calendar" eyebrow="Deadlines and tests">
        <button className="btn-ghost" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>←</button>
        <span className="btn pointer-events-none min-w-[150px]">{month.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' })}</span>
        <button className="btn-ghost" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>→</button>
      </PageHead>
      <Loader state={state}>{(events) => {
        const byDay = {};
        events.forEach((e) => { (byDay[key(new Date(e.at))] ||= []).push(e); });
        const upcoming = events.filter((e) => new Date(e.at) >= new Date());
        return (
          <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
            <div className="card overflow-hidden">
              <div className="grid grid-cols-7 border-b border-ink/10 text-center text-xs font-semibold text-ink/50">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d} className="py-2">{d}</div>)}</div>
              <div className="grid grid-cols-7">
                {days.map((d) => (
                  <div key={key(d)} className={`min-h-[92px] border-b border-r border-ink/5 p-1.5 ${d.getMonth() !== month.getMonth() ? 'bg-ink/[0.02] text-ink/30' : ''}`}>
                    <p className={`mb-1 text-xs font-semibold ${key(d) === today ? 'inline-grid h-6 w-6 place-items-center rounded-full bg-moss-700 text-paper' : ''}`}>{d.getDate()}</p>
                    {(byDay[key(d)] || []).map((e, i) => (
                      <Link key={i} to={e.type === 'assignment' ? `/assignments/${e.id}` : `/quizzes/${e.id}`} title={`${e.course}: ${e.title}`}
                        className={`mb-1 block truncate rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${e.type === 'assignment' ? 'bg-moss-50 text-moss-700' : e.type.endsWith('opens') ? 'bg-ink/5 text-ink/60' : 'bg-clay-100 text-clay-600'}`}>
                        {e.course} {e.title}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <aside className="card h-fit p-5">
              <h2 className="mb-3 font-display text-lg">Coming up</h2>
              {!upcoming.length && <p className="text-sm text-ink/50">Nothing in this period.</p>}
              <ul className="space-y-3">{upcoming.slice(0, 12).map((e, i) => (
                <li key={i} className="text-sm"><Link to={e.type === 'assignment' ? `/assignments/${e.id}` : `/quizzes/${e.id}`} className="font-semibold hover:underline">{e.title}</Link><p className="flex items-center gap-2 text-xs text-ink/50"><KindChip kind={e.type.replace('-opens', '')} />{e.course} · {new Date(e.at).toLocaleString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p></li>
              ))}</ul>
            </aside>
          </div>
        );
      }}</Loader>
    </>
  );
}

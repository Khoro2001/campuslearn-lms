import React, { useEffect } from 'react';

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

const TYPE_STYLES = {
  Lesson: 'bg-moss-50 text-moss-700',
  Assignment: 'bg-clay-100 text-clay-600',
  Quiz: 'bg-amber-100 text-amber-800',
  Project: 'bg-indigo-100 text-indigo-700',
  Resource: 'bg-slate-100 text-slate-700'
};
export function TypeBadge({ type }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${TYPE_STYLES[type] || TYPE_STYLES.Resource}`}>{type}</span>;
}

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

export function Alert({ kind = 'error', children }) {
  if (!children) return null;
  const s = kind === 'error' ? 'border-clay-500/30 bg-clay-100 text-clay-600' : 'border-moss-500/30 bg-moss-50 text-moss-700';
  return <div role="status" className={`rounded-xl border px-3.5 py-2.5 text-sm ${s}`}>{children}</div>;
}

export function Empty({ title, hint }) {
  return (
    <div className="card px-6 py-12 text-center">
      <p className="font-display text-lg">{title}</p>
      {hint && <p className="mt-1 text-sm text-ink/60">{hint}</p>}
    </div>
  );
}

export function Spinner() {
  return <div className="flex justify-center py-16"><div className="h-8 w-8 animate-spin rounded-full border-2 border-moss-100 border-t-moss-700" /></div>;
}

export function Stat({ label, value, note }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">{label}</p>
      <p className="mt-2 font-display text-3xl">{value ?? '—'}</p>
      {note && <p className="mt-1 text-xs text-ink/50">{note}</p>}
    </div>
  );
}

export function Capacity({ enrolled, max }) {
  if (!max) return <span className="text-xs text-ink/50">{enrolled} enrolled · open</span>;
  const pct = Math.min(100, Math.round((enrolled / max) * 100));
  return (
    <div className="w-full">
      <div className="flex justify-between text-xs text-ink/60"><span>{enrolled} / {max} seats</span><span>{pct}%</span></div>
      <div className="mt-1 h-1.5 rounded-full bg-ink/10"><div className={`h-full rounded-full ${pct >= 100 ? 'bg-clay-500' : 'bg-moss-500'}`} style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title}
        className={`max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-paper p-5 sm:rounded-3xl sm:p-7 ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'}`}
        onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl leading-tight">{title}</h2>
          <button onClick={onClose} className="rounded-full p-1.5 text-ink/50 hover:bg-ink/5 hover:text-ink" aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-xl bg-ink/5 p-1">
      {tabs.map((t) => (
        <button key={t.id} onClick={() => onChange(t.id)}
          className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition ${value === t.id ? 'bg-white text-ink shadow-sm' : 'text-ink/60 hover:text-ink'}`}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

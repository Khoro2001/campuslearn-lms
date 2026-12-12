import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from './api';

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
export const fmtDateTime = (d) => (d ? new Date(d).toLocaleString('en-ZA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—');
export const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
export const fromLocalInput = (v) => (v ? new Date(v).toISOString() : null);

export function relative(iso) {
  if (!iso) return '';
  const diff = new Date(iso) - Date.now();
  const abs = Math.abs(diff);
  const units = [['day', 86400000], ['hour', 3600000], ['minute', 60000]];
  for (const [u, ms] of units) {
    if (abs >= ms) {
      const n = Math.round(abs / ms);
      return diff > 0 ? `in ${n} ${u}${n > 1 ? 's' : ''}` : `${n} ${u}${n > 1 ? 's' : ''} ago`;
    }
  }
  return 'now';
}

/** Loads data with an API call and reloads on demand. */
export function useLoad(fn, args, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));
    return api(fn, args).then((data) => setState({ data, error: null, loading: false })).catch((error) => setState({ data: null, error, loading: false }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { load(); }, [load]);
  return { ...state, reload: load };
}

export function Loader({ state, children }) {
  if (state.error) return <Alert>{state.error.message}</Alert>;
  if (state.loading && !state.data) return <Spinner />;
  return children(state.data);
}

export function Spinner() {
  return <div className="flex justify-center py-16"><div className="h-8 w-8 animate-spin rounded-full border-2 border-moss-100 border-t-moss-700" /></div>;
}

export function Alert({ kind = 'error', children, onClose }) {
  if (!children) return null;
  const s = { error: 'border-clay-500/30 bg-clay-100 text-clay-600', ok: 'border-moss-500/30 bg-moss-50 text-moss-700', warn: 'border-sun-600/30 bg-sun-100 text-sun-600', info: 'border-ink/10 bg-white text-ink/80' }[kind];
  return (
    <div role="status" className={`flex items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${s}`}>
      <div>{children}</div>
      {onClose && <button onClick={onClose} className="opacity-60 hover:opacity-100" aria-label="Dismiss">✕</button>}
    </div>
  );
}

/** Runs an action, showing errors and success messages. */
export function useAction() {
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const run = async (fn, ok) => {
    setBusy(true);
    setMsg(null);
    try {
      const r = await fn();
      if (ok) setMsg({ kind: 'ok', text: typeof ok === 'function' ? ok(r) : ok });
      return r;
    } catch (e) {
      setMsg({ kind: 'error', text: e.message });
      return undefined;
    } finally {
      setBusy(false);
    }
  };
  const view = msg ? <Alert kind={msg.kind} onClose={() => setMsg(null)}>{msg.text}</Alert> : null;
  return { run, busy, msg, setMsg, view };
}

export function Field({ label, hint, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink/50">{hint}</span>}
    </label>
  );
}

export function Empty({ title, hint, children }) {
  return (
    <div className="card px-6 py-10 text-center">
      <p className="font-display text-lg">{title}</p>
      {hint && <p className="mt-1 text-sm text-ink/60">{hint}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export function Stat({ label, value, note, tone }) {
  const t = tone === 'warn' ? 'border-clay-500/40 bg-clay-100/40' : '';
  return (
    <div className={`card p-4 ${t}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">{label}</p>
      <p className="mt-1.5 font-display text-3xl">{value ?? '—'}</p>
      {note && <p className="mt-0.5 text-xs text-ink/50">{note}</p>}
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 sm:items-center sm:p-6" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}
        className={`max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-paper p-5 sm:rounded-3xl sm:p-7 ${wide ? 'sm:max-w-4xl' : 'sm:max-w-lg'}`}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl leading-tight">{title}</h2>
          <button onClick={onClose} className="rounded-full p-1.5 text-ink/50 hover:bg-ink/5" aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="-mx-1 flex gap-1 overflow-x-auto border-b border-ink/10 px-1">
      {tabs.map((t) => (
        <button key={t.id} onClick={() => onChange(t.id)}
          className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold transition ${value === t.id ? 'border-moss-700 text-ink' : 'border-transparent text-ink/50 hover:text-ink'}`}>
          {t.label}{t.badge ? <span className="ml-1.5 rounded-full bg-clay-500 px-1.5 text-[10px] text-white">{t.badge}</span> : null}
        </button>
      ))}
    </div>
  );
}

const KIND = {
  quiz: 'bg-sun-100 text-sun-600', test: 'bg-clay-100 text-clay-600', exam: 'bg-clay-100 text-clay-600', assignment: 'bg-moss-50 text-moss-700',
  reading: 'bg-moss-50 text-moss-700', lab: 'bg-indigo-50 text-indigo-700', video: 'bg-sky-50 text-sky-700'
};
export const KindChip = ({ kind }) => <span className={`chip capitalize ${KIND[kind] || 'bg-ink/5'}`}>{kind}</span>;

export function Bar({ value, tone = 'moss' }) {
  const pct = Math.max(0, Math.min(100, value || 0));
  const c = tone === 'clay' ? 'bg-clay-500' : 'bg-moss-500';
  return <div className="h-1.5 w-full rounded-full bg-ink/10"><div className={`h-full rounded-full ${c}`} style={{ width: `${pct}%` }} /></div>;
}

export function Mark({ pct }) {
  if (pct === null || pct === undefined) return <span className="text-ink/40">—</span>;
  const c = pct >= 75 ? 'text-moss-700' : pct >= 50 ? 'text-ink' : 'text-clay-600';
  return <span className={`font-semibold ${c}`}>{pct}%</span>;
}

export const Crumbs = ({ items }) => (
  <nav className="mb-2 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-ink/50">
    {items.map((it, i) => (
      <span key={i} className="flex items-center gap-1.5">
        {i > 0 && <span>/</span>}
        {it.to ? <Link to={it.to} className="hover:text-ink">{it.label}</Link> : <span className="text-ink/70">{it.label}</span>}
      </span>
    ))}
  </nav>
);

export function PageHead({ eyebrow, title, children, crumbs }) {
  return (
    <div className="mb-6">
      {crumbs && <Crumbs items={crumbs} />}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          {eyebrow && <p className="text-sm font-semibold text-moss-700">{eyebrow}</p>}
          <h1 className="font-display text-3xl leading-tight sm:text-4xl">{title}</h1>
        </div>
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
    </div>
  );
}

import { bad } from './errors.js';

export function text(v, field, { min = 1, max = 200, optional = false } = {}) {
  const s = v === undefined || v === null ? '' : String(v).trim();
  if (!s) {
    if (optional) return null;
    throw bad(`${field} is required.`);
  }
  if (s.length < min) throw bad(`${field} must be at least ${min} characters.`);
  if (s.length > max) throw bad(`${field} must be ${max} characters or fewer.`);
  return s;
}

export function int(v, field, { min = -Infinity, max = Infinity, optional = false } = {}) {
  if ((v === undefined || v === null || v === '') && optional) return null;
  const n = Number(v);
  if (!Number.isInteger(n)) throw bad(`${field} must be a whole number.`);
  if (n < min) throw bad(`${field} must be at least ${min}.`);
  if (n > max) throw bad(`${field} must be at most ${max}.`);
  return n;
}

export function num(v, field, { min = -Infinity, max = Infinity, optional = false } = {}) {
  if ((v === undefined || v === null || v === '') && optional) return null;
  const n = Number(v);
  if (!Number.isFinite(n)) throw bad(`${field} must be a number.`);
  if (n < min) throw bad(`${field} must be at least ${min}.`);
  if (n > max) throw bad(`${field} must be at most ${max}.`);
  return n;
}

export function date(v, field, { optional = false } = {}) {
  if (!v) {
    if (optional) return null;
    throw bad(`${field} is required.`);
  }
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) throw bad(`${field} is not a valid date.`);
  return d.toISOString();
}

export function email(v) {
  const s = text(v, 'Email', { max: 160 }).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s)) throw bad('Enter a valid email address.');
  return s;
}

export function oneOf(v, field, options) {
  if (!options.includes(v)) throw bad(`${field} must be one of: ${options.join(', ')}.`);
  return v;
}

export function password(v) {
  const s = String(v || '');
  if (s.length < 8) throw bad('Password must be at least 8 characters.');
  if (!/[A-Za-z]/.test(s) || !/\d/.test(s)) throw bad('Password must contain a letter and a number.');
  return s;
}

export const bool = (v) => v === true || v === 'true' || v === 1 || v === '1' || v === 'on';

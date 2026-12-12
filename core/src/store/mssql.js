// SQL Server store. Every statement is parameterised; table and column names come from
// the fixed schema list, never from user input.
import { TABLES } from '../schema.js';

const IDENT = /^[A-Za-z][A-Za-z0-9]*$/;
function ident(name) {
  if (!IDENT.test(name)) throw new Error(`Bad identifier ${name}`);
  return `[${name}]`;
}

function toDb(table, row) {
  const meta = TABLES[table] || {};
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    if (k === 'id') continue;
    if (meta.json?.includes(k)) out[k] = v === undefined || v === null ? null : JSON.stringify(v);
    else if (meta.dates?.includes(k)) out[k] = v ? new Date(v) : null;
    else out[k] = v === undefined ? null : v;
  }
  return out;
}

function fromDb(table, row) {
  if (!row) return null;
  const meta = TABLES[table] || {};
  const out = { ...row };
  for (const k of meta.json || []) if (typeof out[k] === 'string') out[k] = JSON.parse(out[k]);
  for (const k of meta.dates || []) if (out[k] instanceof Date) out[k] = out[k].toISOString();
  return out;
}

export class MssqlStore {
  /** pool: a connected mssql ConnectionPool (or a Transaction when inside one). */
  constructor(sql, pool) {
    this.sql = sql;
    this.pool = pool;
  }

  static async connect(config) {
    const sql = (await import('mssql')).default;
    const pool = await new sql.ConnectionPool(config).connect();
    return new MssqlStore(sql, pool);
  }

  request() {
    return new this.sql.Request(this.pool);
  }

  where(req, where = {}, prefix = 'w') {
    const parts = [];
    let i = 0;
    for (const [k, v] of Object.entries(where)) {
      if (Array.isArray(v)) {
        if (!v.length) { parts.push('1 = 0'); continue; }
        const names = v.map((item) => { const n = `${prefix}${i++}`; req.input(n, item); return `@${n}`; });
        parts.push(`${ident(k)} IN (${names.join(', ')})`);
      } else if (v === null) {
        parts.push(`${ident(k)} IS NULL`);
      } else {
        const n = `${prefix}${i++}`;
        req.input(n, v);
        parts.push(`${ident(k)} = @${n}`);
      }
    }
    return parts.length ? ` WHERE ${parts.join(' AND ')}` : '';
  }

  async all(table, where = {}) {
    const req = this.request();
    const res = await req.query(`SELECT * FROM ${ident(table)}${this.where(req, where)} ORDER BY [id]`);
    return res.recordset.map((r) => fromDb(table, r));
  }

  async get(table, id) {
    const req = this.request().input('id', Number(id));
    const res = await req.query(`SELECT * FROM ${ident(table)} WHERE [id] = @id`);
    return fromDb(table, res.recordset[0]);
  }

  async one(table, where) {
    const req = this.request();
    const res = await req.query(`SELECT TOP 1 * FROM ${ident(table)}${this.where(req, where)} ORDER BY [id]`);
    return fromDb(table, res.recordset[0]);
  }

  async insert(table, row) {
    const data = toDb(table, row);
    const cols = Object.keys(data);
    const req = this.request();
    cols.forEach((c, i) => req.input(`v${i}`, data[c]));
    const res = await req.query(
      `INSERT INTO ${ident(table)} (${cols.map(ident).join(', ')}) OUTPUT INSERTED.* VALUES (${cols.map((_, i) => `@v${i}`).join(', ')})`
    );
    return fromDb(table, res.recordset[0]);
  }

  async update(table, id, patch) {
    const data = toDb(table, patch);
    const cols = Object.keys(data);
    if (!cols.length) return this.get(table, id);
    const req = this.request().input('id', Number(id));
    cols.forEach((c, i) => req.input(`v${i}`, data[c]));
    const res = await req.query(
      `UPDATE ${ident(table)} SET ${cols.map((c, i) => `${ident(c)} = @v${i}`).join(', ')} OUTPUT INSERTED.* WHERE [id] = @id`
    );
    return fromDb(table, res.recordset[0]);
  }

  async remove(table, where) {
    const req = this.request();
    const res = await req.query(`DELETE FROM ${ident(table)}${this.where(req, where)}`);
    return res.rowsAffected[0];
  }

  async count(table, where = {}) {
    const req = this.request();
    const res = await req.query(`SELECT COUNT(*) AS n FROM ${ident(table)}${this.where(req, where)}`);
    return res.recordset[0].n;
  }

  /** Runs fn inside one serializable transaction. */
  async transaction(fn) {
    if (this.pool instanceof this.sql.Transaction) return fn(this);
    const tx = new this.sql.Transaction(this.pool);
    await tx.begin(this.sql.ISOLATION_LEVEL.SERIALIZABLE);
    try {
      const result = await fn(new MssqlStore(this.sql, tx));
      await tx.commit();
      return result;
    } catch (e) {
      try { await tx.rollback(); } catch { /* already rolled back */ }
      throw e;
    }
  }

  async close() {
    await this.pool.close();
  }
}

// In-memory store: used by the tests and by the browser demo (which saves it to localStorage).
const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

export function matches(row, where = {}) {
  return Object.entries(where).every(([k, v]) => {
    if (Array.isArray(v)) return v.includes(row[k]);
    if (v === null) return row[k] === null || row[k] === undefined;
    return row[k] === v;
  });
}

export class MemoryStore {
  constructor(data = {}) {
    this.data = data.tables ? clone(data.tables) : {};
    this.ids = data.ids ? { ...data.ids } : {};
  }

  table(name) {
    if (!this.data[name]) this.data[name] = [];
    return this.data[name];
  }

  async all(name, where = {}) {
    return this.table(name).filter((r) => matches(r, where)).map(clone);
  }

  async get(name, id) {
    const row = this.table(name).find((r) => r.id === Number(id));
    return row ? clone(row) : null;
  }

  async one(name, where) {
    const row = this.table(name).find((r) => matches(r, where));
    return row ? clone(row) : null;
  }

  async insert(name, row) {
    const id = (this.ids[name] = (this.ids[name] || 0) + 1);
    const saved = { ...clone(row), id };
    this.table(name).push(saved);
    return clone(saved);
  }

  async update(name, id, patch) {
    const row = this.table(name).find((r) => r.id === Number(id));
    if (!row) return null;
    Object.assign(row, clone(patch));
    return clone(row);
  }

  async remove(name, where) {
    const t = this.table(name);
    const keep = t.filter((r) => !matches(r, where));
    const n = t.length - keep.length;
    this.data[name] = keep;
    return n;
  }

  async count(name, where = {}) {
    return this.table(name).filter((r) => matches(r, where)).length;
  }

  /** Runs fn atomically: if it throws, every change it made is undone. */
  async transaction(fn) {
    const snapshot = { data: clone(this.data), ids: { ...this.ids } };
    try {
      return await fn(this);
    } catch (e) {
      this.data = snapshot.data;
      this.ids = snapshot.ids;
      throw e;
    }
  }

  dump() {
    return { tables: clone(this.data), ids: { ...this.ids } };
  }
}

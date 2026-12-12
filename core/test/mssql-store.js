// Used when STORE=mssql: runs every core test against a real SQL Server database.
import fs from 'node:fs';
import path from 'node:path';
import sql from 'mssql';
import { MssqlStore } from '../src/store/mssql.js';

const scripts = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../database/scripts');
const cfg = (database) => ({
  server: process.env.DB_SERVER || 'localhost', port: Number(process.env.DB_PORT || 1433),
  user: process.env.DB_USER || 'sa', password: process.env.DB_PASSWORD, database,
  options: { encrypt: true, trustServerCertificate: true }
});

let shared;
export async function makeStore() {
  if (shared) return shared;
  const master = await new sql.ConnectionPool(cfg('master')).connect();
  await master.request().query("IF DB_ID('CampusLearnTest') IS NULL CREATE DATABASE [CampusLearnTest]");
  await master.close();
  const pool = await new sql.ConnectionPool(cfg('CampusLearnTest')).connect();
  if (!(await pool.request().query("SELECT OBJECT_ID('dbo.users') AS id")).recordset[0].id) {
    for (const f of fs.readdirSync(scripts).filter((x) => x.endsWith('.sql')).sort()) {
      for (const b of fs.readFileSync(path.join(scripts, f), 'utf8').split(/^\s*GO\s*$/m).map((s) => s.trim()).filter(Boolean)) await pool.request().batch(b);
    }
  }
  shared = new MssqlStore(sql, pool);
  return shared;
}

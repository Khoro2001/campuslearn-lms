// Creates the database and its tables on first start, and loads the sample university if asked.
import fs from 'node:fs';
import path from 'node:path';
import sql from 'mssql';
import { MssqlStore } from '@campuslearn/core/store/mssql';
import { seed } from '@campuslearn/core/seed';

const SCRIPTS = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../database/scripts');

export function config(database) {
  return {
    server: process.env.DB_SERVER || 'localhost',
    port: Number(process.env.DB_PORT || 1433),
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD,
    database,
    options: { encrypt: process.env.DB_ENCRYPT !== 'false', trustServerCertificate: process.env.DB_TRUST_CERT !== 'false' },
    pool: { max: 10, min: 0, idleTimeoutMillis: 30000 }
  };
}

async function retry(fn, attempts = 40) {
  for (let i = 1; ; i++) {
    try { return await fn(); } catch (e) {
      if (i >= attempts) throw e;
      console.log(`Waiting for SQL Server (${i}/${attempts}): ${e.message}`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

export async function prepareDatabase({ database = process.env.DB_DATABASE || 'CampusLearn', scriptsDir = SCRIPTS, sampleData = process.env.SAMPLE_DATA !== 'false' } = {}) {
  if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(database)) throw new Error('Bad database name');
  const master = await retry(() => new sql.ConnectionPool(config('master')).connect());
  await master.request().query(`IF DB_ID('${database}') IS NULL CREATE DATABASE [${database}]`);
  await master.close();

  const pool = await retry(() => new sql.ConnectionPool(config(database)).connect());
  const exists = (await pool.request().query(`SELECT OBJECT_ID('dbo.users') AS id`)).recordset[0].id;
  if (!exists) {
    for (const file of fs.readdirSync(scriptsDir).filter((f) => f.endsWith('.sql')).sort()) {
      const batches = fs.readFileSync(path.join(scriptsDir, file), 'utf8').split(/^\s*GO\s*$/m).map((b) => b.trim()).filter(Boolean);
      for (const b of batches) await pool.request().batch(b);
      console.log(`Ran ${file}`);
    }
  }
  const store = new MssqlStore(sql, pool);
  if (sampleData && (await store.count('users')) === 0) {
    console.log('Loading the sample university…');
    const demo = await seed(store);
    console.log(`Sample data loaded. Sign in as ${demo.accounts.map((a) => a.email).join(', ')} with password ${demo.password}`);
  }
  return store;
}

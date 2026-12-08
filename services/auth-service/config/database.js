const sql = require('mssql');

const config = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_DATABASE || 'CampusLearnDB',
  port: Number(process.env.DB_PORT || 1433),
  options: { encrypt: true, trustServerCertificate: true },
  pool: { max: 10, min: 0, idleTimeoutMillis: 30000 }
};

let pool;

// SQL Server takes a while to start in Docker, so keep trying before giving up.
async function connectDB(retries = 40, delayMs = 3000) {
  for (let attempt = 1; ; attempt++) {
    try {
      pool = await sql.connect(config);
      console.log('Connected to SQL Server');
      return pool;
    } catch (err) {
      if (attempt >= retries) throw err;
      console.log(`Waiting for SQL Server (${attempt}/${retries}): ${err.message}`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

function getPool() {
  if (!pool) throw new Error('Database not connected');
  return pool;
}

// Lets the tests swap in a fake pool.
function setPool(p) {
  pool = p;
}

module.exports = { connectDB, getPool, setPool, sql };

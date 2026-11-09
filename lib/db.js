const { Pool } = require('pg');

let pool;

function getPool() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      return null;
    }

    const useSsl = process.env.DATABASE_SSL !== 'false';
    pool = new Pool({
      connectionString,
      max: 3,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });

    pool.on('error', (err) => {
      console.error('Unexpected error on idle database client', err);
    });
  }
  return pool;
}

async function q(text, params = []) {
  const p = getPool();
  if (!p) {
    console.warn('DATABASE_URL is not set. Query skipped.');
    return [];
  }
  try {
    const res = await p.query(text, params);
    return res.rows;
  } catch (err) {
    console.error('Database query error:', err.message);
    throw err;
  }
}

module.exports = {
  getPool,
  q,
};

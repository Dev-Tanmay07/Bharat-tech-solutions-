const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

// 1. Load .env.local then .env
const localEnvPath = path.join(process.cwd(), '.env.local');
const defaultEnvPath = path.join(process.cwd(), '.env');

if (fs.existsSync(localEnvPath)) {
  dotenv.config({ path: localEnvPath });
}
if (fs.existsSync(defaultEnvPath)) {
  dotenv.config({ path: defaultEnvPath });
}

async function runSetup() {
  console.log('--- Bharat Tech Solutions Database Setup ---');

  const databaseUrl = process.env.DATABASE_URL;
  const ownerEmail = process.env.OWNER_EMAIL;
  const ownerPassword = process.env.OWNER_PASSWORD;

  if (!databaseUrl) {
    console.error('ERROR: DATABASE_URL is required in .env or .env.local.');
    process.exit(1);
  }

  if (!ownerEmail || !ownerEmail.includes('@')) {
    console.error('ERROR: OWNER_EMAIL is required and must be a valid email address.');
    process.exit(1);
  }

  if (!ownerPassword || ownerPassword.length < 10) {
    console.error('ERROR: OWNER_PASSWORD is required and must be at least 10 characters long.');
    process.exit(1);
  }

  const useSsl = process.env.DATABASE_SSL !== 'false';
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
  });

  try {
    const client = await pool.connect();
    console.log('Successfully connected to PostgreSQL.');

    // 2. Read and run schema.sql
    const schemaPath = path.join(process.cwd(), 'schema.sql');
    if (!fs.existsSync(schemaPath)) {
      throw new Error('schema.sql file not found in root directory.');
    }
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    console.log('Applying database schema...');
    await client.query(schemaSql);
    console.log('Database tables and indexes created / verified.');

    // 3. Hash password with bcrypt (12 rounds)
    console.log('Hashing owner password (12 rounds)...');
    const passwordHash = await bcrypt.hash(ownerPassword, 12);

    // 4. Upsert single owner row
    const normalizedEmail = ownerEmail.trim().toLowerCase();
    await client.query(
      `INSERT INTO owner (id, email, password_hash)
       VALUES (1, $1, $2)
       ON CONFLICT (id) DO UPDATE SET
         email = EXCLUDED.email,
         password_hash = EXCLUDED.password_hash`,
      [normalizedEmail, passwordHash]
    );

    console.log(`Owner account initialized successfully for: ${normalizedEmail}`);
    console.log('Setup finished with 0 errors.');
    client.release();
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('Setup failed with error:', err.message);
    await pool.end().catch(() => {});
    process.exit(1);
  }
}

runSetup();

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { config } from '../config.js';

const ssl = config.databaseSsl ? { rejectUnauthorized: false } : undefined;
const here = path.dirname(fileURLToPath(import.meta.url));
const target = new URL(config.databaseUrl);
const dbName = decodeURIComponent(target.pathname.slice(1));

if (!/^[A-Za-z0-9_]+$/.test(dbName)) {
  console.error('Database name in DATABASE_URL may only contain letters, numbers and underscores.');
  process.exit(1);
}

try {
  // 1. Create the database if it does not exist yet.
  const adminUrl = new URL(config.databaseUrl);
  adminUrl.pathname = '/postgres';
  const admin = new pg.Client({ connectionString: adminUrl.toString(), ssl });
  await admin.connect();
  const found = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
  if (found.rowCount === 0) {
    await admin.query(`CREATE DATABASE "${dbName}"`);
    console.log(`Created database "${dbName}".`);
  } else {
    console.log(`Database "${dbName}" already exists.`);
  }
  await admin.end();

  // 2. Create the tables.
  const db = new pg.Client({ connectionString: config.databaseUrl, ssl });
  await db.connect();
  await db.query(fs.readFileSync(path.join(here, 'schema.sql'), 'utf8'));
  await db.end();
  console.log('Tables are ready.');
} catch (err) {
  console.error('\nDatabase setup failed:', err.message);
  if (/password authentication/i.test(err.message)) {
    console.error('Check the password in DATABASE_URL (server/.env).');
  } else if (/ECONNREFUSED/.test(err.code || err.message)) {
    console.error('PostgreSQL is not running or the port in DATABASE_URL is wrong (default 5432).');
  }
  process.exit(1);
}

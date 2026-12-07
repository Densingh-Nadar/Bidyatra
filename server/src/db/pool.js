import pg from 'pg';
import { config } from '../config.js';

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  // Supabase requires SSL. Leave sslmode out of DATABASE_URL: options in the URL override this setting.
  ssl: config.databaseSsl ? { rejectUnauthorized: false } : undefined
});

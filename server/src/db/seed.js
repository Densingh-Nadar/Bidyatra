import bcrypt from 'bcryptjs';
import { pool } from './pool.js';
import { config } from '../config.js';

if (config.isProd) {
  console.error('Refusing to seed test accounts in production.');
  process.exit(1);
}

const password = process.env.SEED_PASSWORD || 'Test@1234';
const accounts = [
  { role: 'admin', name: 'Test Admin', email: 'admin@bidyatra.test', phone: '+919000000003' },
  { role: 'driver', name: 'Test Driver', email: 'driver@bidyatra.test', phone: '+919000000002' },
  { role: 'customer', name: 'Test Customer', email: 'customer@bidyatra.test', phone: '+919000000001' }
];
// Initial example rates (₹ per km). Admins will be able to change all of these.
const fares = [
  ['auto', 9, 12, 16, 15],
  ['mini_cab', 11, 14, 20, 18],
  ['sedan', 13, 17, 24, 22],
  ['suv', 17, 21, 30, 28]
];

try {
  const hash = await bcrypt.hash(password, 12);
  for (const a of accounts) {
    const exists = await pool.query('SELECT id FROM users WHERE lower(email) = $1', [a.email]);
    if (exists.rowCount) { console.log(`exists   ${a.email}`); continue; }
    const { rows } = await pool.query(
      `INSERT INTO users (role, name, email, phone, password_hash, phone_verified)
       VALUES ($1,$2,$3,$4,$5,true) RETURNING id`,
      [a.role, a.name, a.email, a.phone, hash]
    );
    const id = rows[0].id;
    if (a.role === 'customer') await pool.query('INSERT INTO customers (user_id) VALUES ($1)', [id]);
    if (a.role === 'admin') await pool.query(`INSERT INTO admin_users (user_id, admin_level) VALUES ($1,'super_admin')`, [id]);
    if (a.role === 'driver') {
      await pool.query(`INSERT INTO drivers (user_id, approval_status) VALUES ($1,'approved')`, [id]);
      await pool.query(
        `INSERT INTO vehicles (driver_id, vehicle_type, registration_number, model) VALUES ($1,'sedan','MH02AB1234','Demo Sedan')`,
        [id]
      );
    }
    console.log(`created  ${a.email}`);
  }
  for (const [type, min, sug, max, emergency] of fares) {
    await pool.query(
      `INSERT INTO fare_settings (city, vehicle_type, min_per_km, suggested_per_km, max_per_km, emergency_per_km)
       VALUES ('DEFAULT',$1,$2,$3,$4,$5) ON CONFLICT (city, vehicle_type) DO NOTHING`,
      [type, min, sug, max, emergency]
    );
  }
  console.log(`\nSeed done. Test password for all three accounts: ${password}`);
} catch (err) {
  console.error('Seed failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}

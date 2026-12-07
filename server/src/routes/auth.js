import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { z } from 'zod';
import { pool } from '../db/pool.js';
import { config } from '../config.js';
import { HttpError, asyncHandler } from '../utils/errors.js';
import { parse } from '../utils/validate.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

const OTP_TTL_MIN = 10;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_SECONDS = 30;
// Compared against when an email is unknown, so response time doesn't reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

const email = z.string().trim().toLowerCase().email('Enter a valid email address').max(254);
const phone = z
  .string()
  .trim()
  .transform((s) => s.replace(/[\s-]/g, ''))
  .refine((s) => /^(\+91|91|0)?[6-9]\d{9}$/.test(s), 'Enter a valid 10-digit Indian mobile number')
  .transform((s) => `+91${s.slice(-10)}`);
const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be 72 characters or fewer')
  .regex(/[A-Za-z]/, 'Password must include a letter')
  .regex(/\d/, 'Password must include a number');

const registerSchema = z.object({
  role: z.enum(['customer', 'driver'], { errorMap: () => ({ message: 'Choose customer or driver' }) }),
  name: z.string().trim().min(2, 'Enter your full name').max(100),
  email,
  phone,
  password
});
const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password').max(200),
  role: z.enum(['customer', 'driver', 'admin']).optional()
});
const verifySchema = z.object({ email, code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code') });
const resendSchema = z.object({ email });

const hashOtp = (userId, code) =>
  crypto.createHmac('sha256', config.jwtSecret).update(`${userId}:${code}`).digest('hex');
const safeEqual = (a, b) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

async function issueOtp(db, userId, phoneNumber) {
  const code = String(crypto.randomInt(100000, 1000000));
  await db.query('UPDATE otp_codes SET used = true WHERE user_id = $1 AND used = false', [userId]);
  await db.query(
    `INSERT INTO otp_codes (user_id, code_hash, expires_at)
     VALUES ($1, $2, now() + make_interval(mins => $3))`,
    [userId, hashOtp(userId, code), OTP_TTL_MIN]
  );
  if (!config.isProd) console.log(`[DEV OTP] ${phoneNumber} -> ${code}`);
  // Production: send `code` to phoneNumber through an SMS provider (Twilio, MSG91, ...) here.
  return code;
}

const publicUser = (u) => ({
  id: u.id,
  role: u.role,
  name: u.name,
  email: u.email,
  phone: u.phone,
  ...(u.role === 'driver' && { approvalStatus: u.approval_status })
});

router.post('/register', asyncHandler(async (req, res) => {
  const d = parse(registerSchema, req.body);
  const hash = await bcrypt.hash(d.password, 12);
  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    const { rows } = await db.query(
      `INSERT INTO users (role, name, email, phone, password_hash)
       VALUES ($1,$2,$3,$4,$5) RETURNING id`,
      [d.role, d.name, d.email, d.phone, hash]
    );
    const id = rows[0].id;
    await db.query(
      d.role === 'driver' ? 'INSERT INTO drivers (user_id) VALUES ($1)' : 'INSERT INTO customers (user_id) VALUES ($1)',
      [id]
    );
    const code = await issueOtp(db, id, d.phone);
    await db.query('COMMIT');
    res.status(201).json({
      message: 'Account created. Enter the code sent to your phone.',
      email: d.email,
      ...(config.exposeDevOtp && { devOtp: code })
    });
  } catch (err) {
    await db.query('ROLLBACK').catch(() => {});
    if (err.code === '23505') {
      throw new HttpError(409, 'An account with this email or phone number already exists.');
    }
    throw err;
  } finally {
    db.release();
  }
}));

router.post('/verify-otp', asyncHandler(async (req, res) => {
  const d = parse(verifySchema, req.body);
  const bad = new HttpError(400, 'That code is incorrect or has expired.');

  const { rows: [user] } = await pool.query('SELECT id FROM users WHERE lower(email) = $1', [d.email]);
  if (!user) throw bad;
  const { rows: [otp] } = await pool.query(
    `SELECT id, code_hash, attempts FROM otp_codes
      WHERE user_id = $1 AND used = false AND expires_at > now()
      ORDER BY created_at DESC LIMIT 1`,
    [user.id]
  );
  if (!otp) throw bad;
  if (otp.attempts >= OTP_MAX_ATTEMPTS) {
    throw new HttpError(429, 'Too many wrong attempts. Request a new code.');
  }
  if (!safeEqual(otp.code_hash, hashOtp(user.id, d.code))) {
    await pool.query('UPDATE otp_codes SET attempts = attempts + 1 WHERE id = $1', [otp.id]);
    throw bad;
  }
  await pool.query('UPDATE otp_codes SET used = true WHERE id = $1', [otp.id]);
  await pool.query('UPDATE users SET phone_verified = true, updated_at = now() WHERE id = $1', [user.id]);
  res.json({ message: 'Phone number verified.' });
}));

router.post('/resend-otp', asyncHandler(async (req, res) => {
  const d = parse(resendSchema, req.body);
  const generic = { message: 'If this account needs verification, a new code has been sent.' };
  const { rows: [user] } = await pool.query(
    'SELECT id, phone, phone_verified FROM users WHERE lower(email) = $1',
    [d.email]
  );
  if (!user || user.phone_verified) return res.json(generic);

  const recent = await pool.query(
    `SELECT 1 FROM otp_codes WHERE user_id = $1 AND created_at > now() - make_interval(secs => $2)`,
    [user.id, OTP_RESEND_SECONDS]
  );
  if (recent.rowCount) {
    throw new HttpError(429, `Please wait ${OTP_RESEND_SECONDS} seconds before requesting another code.`);
  }
  const code = await issueOtp(pool, user.id, user.phone);
  res.json({ ...generic, ...(config.exposeDevOtp && { devOtp: code }) });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const d = parse(loginSchema, req.body);
  const { rows: [user] } = await pool.query(
    `SELECT u.*, dr.approval_status
       FROM users u LEFT JOIN drivers dr ON dr.user_id = u.id
      WHERE lower(u.email) = $1`,
    [d.email]
  );
  const passwordOk = await bcrypt.compare(d.password, user?.password_hash ?? DUMMY_HASH);
  // One generic message for unknown email, wrong password, or signing in on the wrong role's page.
  if (!user || !passwordOk || (d.role && d.role !== user.role)) {
    throw new HttpError(401, 'Incorrect email or password.');
  }
  if (user.status !== 'active') {
    throw new HttpError(403, 'This account is not active. Contact support.');
  }
  if (user.role !== 'admin' && !user.phone_verified) {
    throw new HttpError(403, 'Verify your phone number to continue.', { code: 'PHONE_NOT_VERIFIED' });
  }
  const token = jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: config.jwtExpires
  });
  res.json({ token, user: publicUser(user) });
}));

router.get('/me', authenticate, (req, res) => res.json({ user: publicUser(req.user) }));

export default router;

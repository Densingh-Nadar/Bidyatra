import jwt from 'jsonwebtoken';
import { pool } from '../db/pool.js';
import { config } from '../config.js';
import { HttpError, asyncHandler } from '../utils/errors.js';

// Verifies the token, then re-reads the user so suspended or banned accounts lose access immediately.
export const authenticate = asyncHandler(async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Please sign in to continue.');

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new HttpError(401, 'Your session has expired. Please sign in again.');
  }

  const { rows } = await pool.query(
    `SELECT u.id, u.role, u.name, u.email, u.phone, u.status, u.phone_verified, d.approval_status
       FROM users u LEFT JOIN drivers d ON d.user_id = u.id
      WHERE u.id = $1`,
    [payload.sub]
  );
  const user = rows[0];
  if (!user) throw new HttpError(401, 'Please sign in to continue.');
  if (user.status !== 'active') throw new HttpError(403, 'This account is not active. Contact support.');
  req.user = user;
  next();
});

export const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user?.role)
    ? next()
    : next(new HttpError(403, 'You do not have access to this area.'));

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { pool } from './db/pool.js';
import { HttpError } from './utils/errors.js';
import authRoutes from './routes/auth.js';
import areaRoutes from './routes/areas.js';

const app = express();
app.disable('x-powered-by');
// In development Vite proxies /api, so trust that one hop. In production set TRUST_PROXY to the number of proxies in front of the API.
app.set('trust proxy', config.isProd ? config.trustProxy : 1);
app.use(helmet());
app.use(cors({ origin: config.clientUrl }));
app.use(express.json({ limit: '1mb' }));

const limiter = (limit) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again in a few minutes.' }
  });
app.use('/api', limiter(500));
app.use('/api/auth', limiter(config.isProd ? 30 : 300));

app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, db: true });
  } catch (err) {
    next(err);
  }
});
app.use('/api/auth', authRoutes);
app.use('/api', areaRoutes);
app.use('/api', (req, res, next) => next(new HttpError(404, 'Not found.')));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, code: err.code, fields: err.fields });
  }
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON in request.' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
});

app.listen(config.port, () => console.log(`BidYatra API running on http://localhost:${config.port}`));

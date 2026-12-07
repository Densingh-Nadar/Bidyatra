# BidYatra – Your Journey, Your Price.

Reverse-bidding ride booking platform (customer, driver and admin interfaces).

## Status
- **Phase 1 (done):** landing page, navigation, branding, login and register screens.
- **Phase 2 (built, verify with `npm test`):** PostgreSQL schema (all tables), registration with phone OTP, login, JWT, role-based access (customer / driver / admin), seeded test accounts.
- Phases 3–8 (booking, bidding, admin tools, emergency rides, payments, hardening) are not built yet.

## Requirements
Node.js 18+, PostgreSQL 13+ running locally (pgAdmin is optional).

## Backend setup (`server/`)
```
cd server
copy .env.example .env      # Mac/Linux: cp .env.example .env
```
Edit `.env`: put your postgres password in `DATABASE_URL` and set `JWT_SECRET` to 32+ random characters
(generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
```
npm install
npm run db:setup     # creates the database and tables
npm run db:seed      # creates test accounts and default fare rates
npm run dev          # API on http://localhost:5000
npm test             # in a second terminal, with the API running
```
Test accounts (password from `SEED_PASSWORD`, default `Test@1234`): `admin@bidyatra.test`, `driver@bidyatra.test`, `customer@bidyatra.test`.

## Using Supabase as the database
The tables already exist in the connected Supabase project (all 16, with Row Level Security on). To point the app at it:
1. Supabase dashboard > **Connect** > copy the **Session pooler** string.
2. In `server/.env` set `DATABASE_URL` to it (put your database password in, and do not add `?sslmode=...`) and set `DATABASE_SSL=true`.
3. Run `npm run db:setup` (safe to repeat), `npm run db:seed`, `npm run dev`, then `npm test`.
`DATABASE_SSL=true` skips certificate verification; for production use Supabase's CA certificate instead.
Delete the seeded `@bidyatra.test` accounts before any real launch.

## Front end (`client/`)
```
cd client
npm install
npm run dev          # http://localhost:5173 (proxies /api to port 5000)
```

## Auth API
| Method | Path | Notes |
|---|---|---|
| POST | /api/auth/register | role `customer` or `driver`; admins can't self-register |
| POST | /api/auth/verify-otp | email + 6-digit code |
| POST | /api/auth/resend-otp | 30 s cooldown |
| POST | /api/auth/login | optional `role` must match the account |
| GET | /api/auth/me | requires `Authorization: Bearer <token>` |
| GET | /api/{customer,driver,admin}/ping | role-protected check |

## OTP and SMS
No SMS provider is connected. In development the OTP is printed in the server terminal and returned in the API response (`DEV_EXPOSE_OTP=true`). In production (`NODE_ENV=production`) it is never returned, and you must send it from `issueOtp()` in `server/src/routes/auth.js` using a provider such as Twilio or MSG91.

## Notes
- Passwords are hashed with bcrypt (the `bcryptjs` package, same algorithm, no native build needed on Windows).
- The login token is kept in browser localStorage for now; httpOnly cookies are a hardening option for Phase 8.

## Environment variables
Server: `PORT`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `NODE_ENV`, `DEV_EXPOSE_OTP`, `SEED_PASSWORD`.
Later phases: `GOOGLE_MAPS_API_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, SMS provider keys. Keep these on the server only.

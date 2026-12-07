// End-to-end checks for Phase 2. Needs the server running and `npm run db:seed` done.
const BASE = process.env.API_URL || 'http://localhost:5000';
const SEED_PASSWORD = process.env.SEED_PASSWORD || 'Test@1234';

let passed = 0;
let failed = 0;
const call = async (method, path, body, token) => {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
};
const check = (name, ok, detail = '') => {
  ok ? passed++ : failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  ${detail}`}`);
};

try {
  const health = await call('GET', '/api/health');
  check('server and database are reachable', health.status === 200 && health.data.db === true, JSON.stringify(health));

  const stamp = Date.now();
  const user = {
    role: 'customer',
    name: 'Test Person',
    email: `test.${stamp}@bidyatra.test`,
    phone: `9${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`,
    password: 'Passw0rdTest'
  };

  const weak = await call('POST', '/api/auth/register', { ...user, password: 'short' });
  check('weak password is rejected', weak.status === 400, JSON.stringify(weak));

  const asAdmin = await call('POST', '/api/auth/register', { ...user, role: 'admin' });
  check('cannot self-register as admin', asAdmin.status === 400, JSON.stringify(asAdmin));

  const reg = await call('POST', '/api/auth/register', user);
  check('customer registers', reg.status === 201, JSON.stringify(reg));
  const otp = reg.data.devOtp;
  if (!otp) throw new Error('No devOtp returned. Set DEV_EXPOSE_OTP=true in server/.env and restart the server.');

  const dupe = await call('POST', '/api/auth/register', user);
  check('duplicate email is rejected', dupe.status === 409, JSON.stringify(dupe));

  const early = await call('POST', '/api/auth/login', { email: user.email, password: user.password });
  check('login blocked before phone verification', early.status === 403 && early.data.code === 'PHONE_NOT_VERIFIED', JSON.stringify(early));

  const wrongCode = otp === '000000' ? '111111' : '000000';
  const badOtp = await call('POST', '/api/auth/verify-otp', { email: user.email, code: wrongCode });
  check('wrong OTP is rejected', badOtp.status === 400, JSON.stringify(badOtp));

  const goodOtp = await call('POST', '/api/auth/verify-otp', { email: user.email, code: otp });
  check('correct OTP verifies the phone', goodOtp.status === 200, JSON.stringify(goodOtp));

  const badPw = await call('POST', '/api/auth/login', { email: user.email, password: 'WrongPass123' });
  check('wrong password is rejected', badPw.status === 401, JSON.stringify(badPw));

  const wrongPage = await call('POST', '/api/auth/login', { email: user.email, password: user.password, role: 'admin' });
  check('customer cannot log in on the admin page', wrongPage.status === 401, JSON.stringify(wrongPage));

  const login = await call('POST', '/api/auth/login', { email: user.email, password: user.password, role: 'customer' });
  check('customer logs in and gets a token', login.status === 200 && !!login.data.token, JSON.stringify(login));
  const cToken = login.data.token;

  const noToken = await call('GET', '/api/auth/me');
  check('/me without a token is rejected', noToken.status === 401, JSON.stringify(noToken));
  const me = await call('GET', '/api/auth/me', null, cToken);
  check('/me returns the customer', me.status === 200 && me.data.user?.role === 'customer', JSON.stringify(me));
  const fake = await call('GET', '/api/auth/me', null, 'not.a.token');
  check('forged token is rejected', fake.status === 401, JSON.stringify(fake));

  check('customer can open the customer area', (await call('GET', '/api/customer/ping', null, cToken)).status === 200);
  check('customer is blocked from the admin area', (await call('GET', '/api/admin/ping', null, cToken)).status === 403);
  check('customer is blocked from the driver area', (await call('GET', '/api/driver/ping', null, cToken)).status === 403);

  const admin = await call('POST', '/api/auth/login', { email: 'admin@bidyatra.test', password: SEED_PASSWORD, role: 'admin' });
  check('seeded admin logs in', admin.status === 200 && !!admin.data.token, `${JSON.stringify(admin)} (did you run npm run db:seed?)`);
  check('admin can open the admin area', (await call('GET', '/api/admin/ping', null, admin.data.token)).status === 200);
  check('admin is blocked from the customer area', (await call('GET', '/api/customer/ping', null, admin.data.token)).status === 403);

  const driver = await call('POST', '/api/auth/login', { email: 'driver@bidyatra.test', password: SEED_PASSWORD, role: 'driver' });
  check('seeded driver logs in', driver.status === 200 && driver.data.user?.approvalStatus === 'approved', JSON.stringify(driver));
  check('driver can open the driver area', (await call('GET', '/api/driver/ping', null, driver.data.token)).status === 200);
  check('driver is blocked from the admin area', (await call('GET', '/api/admin/ping', null, driver.data.token)).status === 403);
} catch (err) {
  failed++;
  console.log(`\nERROR  ${err.message}`);
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

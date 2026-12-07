import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Info } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

const copy = {
  customer: { title: 'Customer', login: '/login', register: '/register', blurb: 'Book rides and compare driver offers.' },
  driver: { title: 'Driver', login: '/driver/login', register: '/driver/register', blurb: 'Bid on rides near you.' },
  admin: { title: 'Admin', login: '/admin/login', register: null, blurb: 'Authorised administrators only.' }
};

const Field = ({ label, type = 'text', value, onChange, autoComplete, ...rest }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-medium text-navy">{label}</span>
    <input className="field" type={type} value={value} onChange={onChange} autoComplete={autoComplete} required {...rest} />
  </label>
);

export default function AuthPage({ role, mode }) {
  const c = copy[role];
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [step, setStep] = useState('form'); // 'form' | 'otp'
  const [code, setCode] = useState('');
  const [devOtp, setDevOtp] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const run = async (fn) => {
    setError('');
    setBusy(true);
    try { await fn(); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  const showOtp = (resp) => { setDevOtp(resp?.devOtp || null); setCode(''); setStep('otp'); };
  const finish = async () => { await login(form.email, form.password, role); navigate('/account'); };

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (isRegister) {
        showOtp(await api('/auth/register', { method: 'POST', body: { role, ...form } }));
        return;
      }
      try {
        await finish();
      } catch (err) {
        if (err.code !== 'PHONE_NOT_VERIFIED') throw err;
        let resp = {};
        try { resp = await api('/auth/resend-otp', { method: 'POST', body: { email: form.email } }); } catch { /* a code was sent moments ago */ }
        showOtp(resp);
      }
    });
  };
  const verify = (e) => {
    e.preventDefault();
    run(async () => {
      await api('/auth/verify-otp', { method: 'POST', body: { email: form.email, code } });
      await finish();
    });
  };
  const resend = () =>
    run(async () => {
      const resp = await api('/auth/resend-otp', { method: 'POST', body: { email: form.email } });
      setDevOtp(resp.devOtp || null);
    });

  return (
    <div className="bg-mist py-12 sm:py-20">
      <div className="container-x grid max-w-4xl gap-8 md:grid-cols-5">
        <div className="md:col-span-2 md:pt-6">
          <img src="/logo.png" alt="" className="h-16 w-16" />
          <h1 className="mt-5 text-3xl font-extrabold">{c.title} {isRegister ? 'registration' : 'login'}</h1>
          <p className="mt-2 text-ink/70">{c.blurb}</p>
          <div className="mt-6 flex flex-wrap gap-2 text-sm">
            {Object.entries(copy).map(([k, v]) => (
              <Link key={k} to={v.login} className={`rounded-full px-4 py-1.5 font-medium ${k === role ? 'bg-navy text-white' : 'bg-white text-navy ring-1 ring-navy/15 hover:bg-navy-50'}`}>{v.title}</Link>
            ))}
          </div>
        </div>

        {step === 'form' ? (
          <form onSubmit={submit} className="space-y-4 rounded-3xl bg-white p-6 shadow-soft sm:p-8 md:col-span-3">
            {isRegister && <Field label="Full name" value={form.name} onChange={set('name')} autoComplete="name" />}
            {isRegister && <Field label="Mobile number" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="10-digit number" />}
            <Field label="Email" type="email" value={form.email} onChange={set('email')} autoComplete="email" />
            <Field label="Password" type="password" value={form.password} onChange={set('password')} autoComplete={isRegister ? 'new-password' : 'current-password'} {...(isRegister && { minLength: 8 })} />
            {isRegister && <p className="-mt-2 text-xs text-ink/60">At least 8 characters, with a letter and a number.</p>}
            {isRegister && role === 'driver' && (
              <p className="rounded-xl bg-saffron-50 p-3 text-sm">After you register, you’ll upload your licence, vehicle and ID documents. An admin must approve you before you can accept rides.</p>
            )}
            {error && <p role="alert" className="flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-sos"><AlertCircle size={18} className="mt-0.5 shrink-0" />{error}</p>}
            <button className="btn-dark w-full" type="submit" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}</button>
            {c.register && (
              <p className="text-center text-sm text-ink/70">
                {isRegister
                  ? <>Already registered? <Link className="font-semibold text-teal-700" to={c.login}>Log in</Link></>
                  : <>New to BidYatra? <Link className="font-semibold text-teal-700" to={c.register}>Create an account</Link></>}
              </p>
            )}
          </form>
        ) : (
          <form onSubmit={verify} className="space-y-4 rounded-3xl bg-white p-6 shadow-soft sm:p-8 md:col-span-3">
            <h2 className="text-xl font-bold">Verify your mobile number</h2>
            <p className="text-sm text-ink/70">Enter the 6-digit code for {form.phone || 'your phone'}. It expires in 10 minutes.</p>
            {devOtp && (
              <p className="flex gap-2 rounded-xl bg-navy-50 p-3 text-sm text-navy">
                <Info size={18} className="mt-0.5 shrink-0" />
                Development mode: no SMS provider is connected, so your code is <strong className="tabular-nums">{devOtp}</strong>.
              </p>
            )}
            <Field label="Verification code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" />
            {error && <p role="alert" className="flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-sos"><AlertCircle size={18} className="mt-0.5 shrink-0" />{error}</p>}
            <button className="btn-dark w-full" type="submit" disabled={busy || code.length !== 6}>{busy ? 'Please wait…' : 'Verify and continue'}</button>
            <button type="button" onClick={resend} disabled={busy} className="w-full text-sm font-semibold text-teal-700">Send a new code</button>
          </form>
        )}
      </div>
    </div>
  );
}

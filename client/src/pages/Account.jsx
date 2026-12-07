import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

const approval = { pending: 'Pending admin approval', approved: 'Approved', rejected: 'Rejected' };

export default function Account() {
  const { user, loading } = useAuth();
  const [access, setAccess] = useState('Checking access…');

  useEffect(() => {
    if (!user) return;
    api(`/${user.role}/ping`)
      .then(() => setAccess(`The server confirmed your ${user.role} access.`))
      .catch((err) => setAccess(err.message));
  }, [user]);

  if (loading) return <div className="container-x py-24">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;

  const rows = [
    ['Name', user.name],
    ['Email', user.email],
    ['Mobile', user.phone],
    ['Role', user.role],
    ...(user.role === 'driver' ? [['Approval', approval[user.approvalStatus] || user.approvalStatus]] : [])
  ];

  return (
    <div className="container-x max-w-2xl py-16">
      <h1 className="text-3xl font-extrabold">Your account</h1>
      <dl className="mt-8 divide-y divide-navy/10 rounded-2xl border border-navy/10">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 px-5 py-3 text-sm">
            <dt className="text-ink/60">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 rounded-xl bg-teal-50 p-4 text-sm text-teal-700">{access}</p>
      <p className="mt-4 text-sm text-ink/60">The {user.role} dashboard is built in the next phases.</p>
    </div>
  );
}

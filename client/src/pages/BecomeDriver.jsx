import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

const docs = ['Full name, phone number and email', 'Profile photograph', 'Driving licence', 'Vehicle registration number and type', 'Vehicle documents', 'Identity verification document'];

export default function BecomeDriver() {
  return (
    <div className="container-x py-16">
      <h1 className="max-w-2xl text-4xl font-extrabold">Drive with BidYatra and name your own fare</h1>
      <p className="mt-3 max-w-2xl text-ink/70">See ride requests nearby, bid within the fair range, and keep control of what you earn.</p>
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div className="rounded-3xl bg-mist p-8">
          <h2 className="text-xl font-bold">What you’ll need</h2>
          <ul className="mt-5 space-y-3">
            {docs.map((d) => <li key={d} className="flex gap-3 text-sm"><Check size={18} className="mt-0.5 shrink-0 text-teal" />{d}</li>)}
          </ul>
        </div>
        <div className="rounded-3xl bg-navy p-8 text-white">
          <h2 className="text-xl font-bold text-white">Approval comes first</h2>
          <p className="mt-4 text-sm leading-relaxed text-white/80">An admin reviews your documents. Once approved, you can go online, bid on requests and accept emergency rides. Applications can be approved or rejected with a reason.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/driver/register" className="btn-primary">Apply as a driver</Link>
            <Link to="/driver/login" className="btn border border-white/30 text-white hover:bg-white/10">Driver login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { Star, Check, ShieldCheck, Share2, PhoneCall, UserCheck, Siren, Zap } from 'lucide-react';
import Steps from '../components/Steps.jsx';
import Faq from '../components/Faq.jsx';

const sampleBids = [
  { name: 'Ramesh K.', car: 'Sedan · MH 02 AB 1234', price: 212, eta: '4 min', rating: 4.8 },
  { name: 'Imran S.', car: 'Sedan · MH 04 CD 5678', price: 198, eta: '7 min', rating: 4.6, best: true },
  { name: 'Suresh P.', car: 'Sedan · MH 01 EF 9012', price: 225, eta: '3 min', rating: 4.9 }
];

function Section({ title, intro, children, tint }) {
  return (
    <section className={tint ? 'bg-mist/60' : ''}>
      <div className="container-x py-16 sm:py-20">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-extrabold sm:text-4xl">{title}</h2>
          {intro && <p className="mt-3 text-ink/70">{intro}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

const List = ({ items }) => (
  <ul className="space-y-3">
    {items.map((t) => (
      <li key={t} className="flex gap-3 text-sm"><Check size={18} className="mt-0.5 shrink-0 text-teal" />{t}</li>
    ))}
  </ul>
);

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden bg-gradient-to-b from-white to-mist">
        <div className="container-x grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-24">
          <div className="rise">
            <h1 className="text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-6xl">Don’t Accept the Fare. Set Your Price.</h1>
            <p className="mt-5 max-w-lg text-lg text-ink/75">Book affordable rides by letting nearby drivers compete to offer you the best price.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary">Book a Ride</Link>
              <Link to="/become-a-driver" className="btn-ghost">Become a Driver</Link>
            </div>
            <p className="mt-6 text-sm text-ink/60">Your Journey, Your Price.</p>
          </div>

          <div className="rise relative" style={{ animationDelay: '.15s' }} aria-label="Example of ride offers">
            <div className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-navy/5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-ink/55">Example · Andheri to Bandra, 9.4 km</p>
                  <p className="font-bold text-navy">3 offers received</p>
                </div>
                <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold tabular-nums text-teal-700">06:42 left</span>
              </div>
              <div className="mt-4 space-y-3">
                {sampleBids.map((b) => (
                  <div key={b.name} className={`flex items-center gap-3 rounded-2xl p-3 ${b.best ? 'bg-saffron-50 ring-1 ring-saffron/40' : 'bg-mist'}`}>
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-white">{b.name[0]}</div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy">{b.name}</p>
                      <p className="truncate text-xs text-ink/60">{b.car}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-ink/70"><Star size={12} className="fill-saffron text-saffron" />{b.rating} · pickup in {b.eta}</p>
                    </div>
                    <p className="text-lg font-extrabold tabular-nums text-navy">₹{b.price}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-center text-xs text-ink/50">Illustration with sample data. Live offers arrive in the customer dashboard.</p>
            </div>
          </div>
        </div>
      </section>

      <Section title="How bidding works" intro="You describe the trip. Drivers compete. You decide.">
        <Steps />
      </Section>

      <Section title="Built for both sides of the ride" tint>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl bg-white p-8 shadow-soft">
            <h3 className="mb-5 text-xl font-bold">For customers</h3>
            <List items={['Compare several offers before you commit', 'Fair price range protects you from inflated bids', 'Live tracking and a start OTP on every ride', 'Emergency rides at a fixed, upfront fare', 'Cash, UPI or online payment']} />
          </div>
          <div className="rounded-3xl bg-navy p-8 text-white shadow-soft">
            <h3 className="mb-5 text-xl font-bold text-white">For drivers</h3>
            <ul className="space-y-3">
              {['Choose your own price within the permitted range', 'Update your bid while bidding is open', 'See distance and ride details before you bid', 'Transparent earnings: daily, weekly, monthly', 'Fair, reviewed penalty process'].map((t) => (
                <li key={t} className="flex gap-3 text-sm"><Check size={18} className="mt-0.5 shrink-0 text-saffron" />{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section title="Safety features" intro="Every ride has checks on both sides.">
        <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {[
            [UserCheck, 'Verified drivers', 'Licence, vehicle and ID documents are reviewed by an admin before a driver can accept rides.'],
            [ShieldCheck, 'Start OTP', 'The ride begins only when the customer shares the OTP with the driver.'],
            [Share2, 'Share live location', 'Send your trip to trusted contacts and let them follow along.'],
            [PhoneCall, 'Masked calls', 'Customers and drivers can talk without seeing each other’s phone numbers.']
          ].map(([Icon, t, d]) => (
            <div key={t} className="flex gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700"><Icon size={22} /></span>
              <div><h3 className="font-bold">{t}</h3><p className="mt-1 text-sm text-ink/70">{d}</p></div>
            </div>
          ))}
        </div>
      </Section>

      {/* Emergency */}
      <section className="bg-sos text-white">
        <div className="container-x grid gap-10 py-16 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="flex items-center gap-3 text-3xl font-extrabold text-white sm:text-4xl"><Siren size={34} />Emergency ride</h2>
            <p className="mt-4 max-w-lg text-white/90">Need to get somewhere urgently? Skip bidding. You see a fixed fare based on distance, nearby drivers are alerted with priority, and the first suitable driver to accept takes your ride.</p>
            <p className="mt-4 max-w-lg rounded-xl bg-black/20 p-4 text-sm">Emergency rides are a transport service. For police, ambulance or fire, call your local emergency number (112 in India).</p>
          </div>
          <div className="rounded-3xl bg-white p-6 text-ink shadow-soft">
            <p className="flex items-center gap-2 text-sm font-semibold text-sos"><Zap size={16} />Fixed fare example</p>
            <p className="mt-3 text-2xl font-extrabold text-navy">8 km × ₹15 = ₹120</p>
            <p className="mt-1 text-sm text-ink/65">Auto rate shown. Rates differ by vehicle and are set by BidYatra admins.</p>
            <Link to="/register" className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-sos px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700">Emergency Ride</Link>
          </div>
        </div>
      </section>

      <Section title="Frequently asked questions">
        <div className="max-w-3xl"><Faq /></div>
      </Section>
    </>
  );
}

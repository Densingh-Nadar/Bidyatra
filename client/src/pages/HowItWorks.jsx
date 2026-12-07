import { Link } from 'react-router-dom';
import Steps from '../components/Steps.jsx';

export default function HowItWorks() {
  return (
    <div className="container-x py-16">
      <h1 className="text-4xl font-extrabold">How it works</h1>
      <p className="mt-3 max-w-2xl text-ink/70">From request to ride in four steps. Bidding runs for exactly 10 minutes, timed by our servers.</p>
      <div className="mt-10"><Steps /></div>
      <div className="mt-10 max-w-3xl rounded-2xl bg-navy-50 p-6 text-sm leading-relaxed">
        <strong className="text-navy">When bidding ends:</strong> accept an offer and the request closes at once, so only one driver gets the ride. If you don’t choose, the request expires and you can start a new one.
      </div>
      <Link to="/register" className="btn-primary mt-8">Book a Ride</Link>
    </div>
  );
}

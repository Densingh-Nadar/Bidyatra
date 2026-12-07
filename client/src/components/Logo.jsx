import { Link } from 'react-router-dom';

export default function Logo({ light = false, size = 40 }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="BidYatra home">
      <span className={light ? 'rounded-xl bg-white p-1' : ''}>
        <img src="/logo.png" alt="" width={size} height={size} style={{ width: size, height: size }} />
      </span>
      <span className={`text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-navy'}`}>
        Bid<span className="text-saffron">Yatra</span>
      </span>
    </Link>
  );
}

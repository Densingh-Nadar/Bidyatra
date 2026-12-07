import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import Logo from './Logo.jsx';
import { site } from '../config/site.js';

export default function Footer() {
  return (
    <footer className="bg-navy text-white/80">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm">{site.tagline} Nearby drivers compete for your ride, and you choose the offer that suits you.</p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Explore</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white" to="/how-it-works">How it works</Link></li>
            <li><Link className="hover:text-white" to="/become-a-driver">Become a driver</Link></li>
            <li><Link className="hover:text-white" to="/driver/login">Driver login</Link></li>
            <li><Link className="hover:text-white" to="/admin/login">Admin login</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Contact</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex gap-2"><Mail size={16} className="mt-0.5 shrink-0" />{site.email}</li>
            <li className="flex gap-2"><Phone size={16} className="mt-0.5 shrink-0" />{site.phone}</li>
            <li className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0" />{site.address}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs">© {new Date().getFullYear()} BidYatra. All rights reserved.</div>
    </footer>
  );
}

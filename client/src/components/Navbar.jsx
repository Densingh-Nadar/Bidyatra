import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo.jsx';
import { nav } from '../config/site.js';
import { useAuth } from '../auth.jsx';

const link = ({ isActive }) =>
  `text-sm font-medium transition ${isActive ? 'text-navy' : 'text-ink/70 hover:text-navy'}`;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const close = () => setOpen(false);

  const actions = (cls) =>
    user ? (
      <>
        <Link to="/account" onClick={close} className={`btn-ghost ${cls}`}>Account</Link>
        <button onClick={() => { logout(); close(); }} className={`btn-dark ${cls}`}>Log out</button>
      </>
    ) : (
      <>
        <Link to="/login" onClick={close} className={`btn-ghost ${cls}`}>Login</Link>
        <Link to="/register" onClick={close} className={`btn-dark ${cls}`}>Register</Link>
      </>
    );

  return (
    <header className="sticky top-0 z-40 border-b border-navy/10 bg-white/90 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          {nav.map((n) => <NavLink key={n.to} to={n.to} end className={link}>{n.label}</NavLink>)}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">{actions('!py-2')}</div>
        <button className="rounded-lg p-2 lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="border-t border-navy/10 bg-white lg:hidden">
          <nav className="container-x flex flex-col gap-1 py-4" aria-label="Mobile">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} end onClick={close} className={`${link({ isActive: false })} rounded-lg px-2 py-3`}>{n.label}</NavLink>
            ))}
            <div className="mt-3 flex gap-3 [&>*]:flex-1">{actions('')}</div>
          </nav>
        </div>
      )}
    </header>
  );
}

import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import HowItWorks from './pages/HowItWorks.jsx';
import BecomeDriver from './pages/BecomeDriver.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Account from './pages/Account.jsx';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollTop />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/become-a-driver" element={<BecomeDriver />} />
          <Route path="/login" element={<AuthPage role="customer" mode="login" />} />
          <Route path="/register" element={<AuthPage role="customer" mode="register" />} />
          <Route path="/driver/login" element={<AuthPage role="driver" mode="login" />} />
          <Route path="/driver/register" element={<AuthPage role="driver" mode="register" />} />
          <Route path="/admin/login" element={<AuthPage role="admin" mode="login" />} />
          <Route path="/account" element={<Account />} />
          <Route path="*" element={<div className="container-x py-32 text-center"><h1 className="text-3xl font-bold">Page not found</h1><p className="mt-2">Check the address or go back home.</p></div>} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

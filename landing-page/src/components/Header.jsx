import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { 
  BookOpen, 
  Menu, 
  X, 
  Shield, 
  Award, 
  Sparkles, 
  ChevronRight, 
  ArrowRight, 
  Mail,
  ExternalLink
} from 'lucide-react';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Automatic Local or Live Admin URL based on window.location
  const getAdminLoginUrl = () => {
    if (typeof window === 'undefined') return 'http://localhost:5174/login';
    const hostname = window.location.hostname;
    const isLocalhost =
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname.startsWith('192.168.') ||
      hostname.endsWith('.local');

    if (isLocalhost) {
      // Local development environment: automatically uses current host on port 5174
      return `${window.location.protocol}//${hostname}:5174/login`;
    }

    // Live Production Cloud environment: uses env variable or production domain
    if (import.meta.env?.VITE_ADMIN_URL) {
      const base = import.meta.env.VITE_ADMIN_URL;
      return base.endsWith('/login') ? base : `${base.replace(/\/$/, '')}/login`;
    }

    return 'https://book-distribution-h663.vercel.app/login';
  };

  const adminLoginUrl = getAdminLoginUrl();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: '5-Tier System', path: '/hierarchy', icon: Shield },
    { name: 'Books Catalog', path: '/books', icon: BookOpen },
    { name: 'Leaderboard', path: '/leaderboard', icon: Award },
    { name: 'Quotes', path: '/quotes', icon: Sparkles },
    { name: 'Contact Us', path: '/contact', icon: Mail },
  ];

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-white/95 backdrop-blur-xl border-b border-amber-300/60 shadow-lg shadow-amber-950/5 py-2.5' 
        : 'bg-white/80 backdrop-blur-md border-b border-amber-200/50 py-3.5'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-3.5 group">
            <div className="relative w-11 h-11 rounded-2xl bg-white p-1 flex items-center justify-center shadow-md shadow-saffron-500/20 group-hover:scale-105 transition-all duration-300 ring-2 ring-amber-300/80 overflow-hidden">
              <img 
                src="/images/iskcon_logo (1).jpg" 
                alt="ISKCON Official Logo" 
                className="w-full h-full object-contain rounded-xl"
              />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-wider text-slate-900 font-cinzel">ISKCON</span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-gradient-to-r from-saffron-100 to-amber-100 text-saffron-900 border border-saffron-300 font-bold tracking-widest uppercase">
                  SANKIRTAN
                </span>
              </div>
              <p className="text-[11px] text-amber-900/80 font-sans tracking-wide font-medium">Book Distribution Directorate</p>
            </div>
          </Link>

          {/* Desktop Navigation Menus (5 menus with luxury pill highlight) */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-1.5 p-1.5 rounded-2xl bg-amber-50/60 border border-amber-200/60 backdrop-blur-xs">
            {navLinks.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-xl text-xs lg:text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                    isActive
                      ? 'text-saffron-800 bg-white shadow-sm border border-saffron-200/80 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>

          {/* Right Action: Luxury Auto Local / Live Login CTA */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href={adminLoginUrl}
              target="_blank"
              rel="noreferrer"
              className="relative inline-flex items-center justify-center px-5 py-2.5 text-xs lg:text-sm font-bold text-white transition-all duration-300 rounded-xl overflow-hidden group bg-gradient-to-r from-saffron-600 via-amber-600 to-saffron-600 hover:from-saffron-500 hover:to-amber-500 shadow-md shadow-saffron-600/30 hover:scale-[1.02] border border-saffron-400/80 active:scale-95 cursor-pointer"
              title="Open Sankirtan Admin Portal Login"
            >
              {/* Animated Sheen highlight */}
              <div className="absolute inset-0 w-1/2 h-full bg-white/20 skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-1000 ease-in-out"></div>
              
              <span className="relative flex items-center gap-2">
                <span>Login</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </a>
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-slate-700 hover:text-saffron-600 hover:bg-amber-100 transition-colors shadow-xs"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Dropdown Menu with animation */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white/98 border-b border-amber-200 px-4 pt-3 pb-6 space-y-2 backdrop-blur-xl shadow-xl mt-2 text-left">
          {navLinks.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-3 rounded-xl text-base font-semibold flex items-center justify-between ${
                  isActive
                    ? 'text-saffron-800 bg-saffron-50 border border-saffron-300'
                    : 'text-slate-700 hover:text-saffron-700 hover:bg-amber-50/80'
                }`
              }
            >
              <span>{item.name}</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </NavLink>
          ))}

          {/* Mobile Action Button */}
          <div className="pt-3">
            <a
              href={adminLoginUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-base font-bold text-white bg-gradient-to-r from-saffron-600 to-amber-600 shadow-md shadow-saffron-600/30 border border-saffron-500 cursor-pointer"
            >
              <span>Login to Sankirtan Portal</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

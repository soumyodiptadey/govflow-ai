import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Shield, X } from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import { ThemeSwitcher } from './ThemeSwitcher';

interface PublicNavbarProps {
  onOpenAuth: (mode: 'login' | 'register') => void;
}

const PUBLIC_NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/services', label: 'Services' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/civic-departments', label: 'Departments' },
  { to: '/about', label: 'About Us' },
  { to: '/support', label: 'Support' },
  { to: '/contact', label: 'Contact' },
];

export function PublicNavbar({ onOpenAuth }: PublicNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { authUser, isAuthenticated, logout } = useCivic();

  return (
    <header className="sticky top-3 z-40 px-3 sm:px-6 lg:px-8 pointer-events-none">
      <div className="max-w-7xl mx-auto liquid-glass rounded-full h-14 sm:h-[62px] px-3.5 sm:px-5 flex items-center justify-between gap-4 pointer-events-auto">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 font-display text-base sm:text-[17px] font-bold tracking-tight text-[#1D272C] dark:text-[#F3F7F7] whitespace-nowrap shrink-0 pl-1"
        >
          <span className="w-8 h-8 rounded-full btn-teal flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" aria-hidden="true" />
          </span>
          <span>GovFlow Ai</span>
        </Link>

        {/* Zone 2: iOS 27 Floating Capsule Navigation Pill Track */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 p-1 rounded-full liquid-glass-track text-[13px] font-medium text-[#55646C] dark:text-[#A3B1B6]"
        >
          {PUBLIC_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-full whitespace-nowrap shrink-0 transition-all ${
                  isActive
                    ? 'liquid-glass-active text-[#0F6D63] dark:text-[#6CE0D2] font-semibold'
                    : 'hover:text-[#1D272C] dark:hover:text-[#F3F7F7]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Theme + Login/Register Capsule Controls */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <ThemeSwitcher compact />
          {isAuthenticated && authUser ? (
            <>
              <Link
                to="/dashboard"
                className="btn-teal px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
              >
                Open Portal ({authUser.fullName.split(' ')[0]})
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                className="px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold text-[#55646C] dark:text-[#A3B1B6] hover:bg-black/5 dark:hover:bg-white/10 whitespace-nowrap shrink-0"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-[#1D272C] dark:text-[#F3F7F7] hover:bg-black/5 dark:hover:bg-white/10 whitespace-nowrap shrink-0"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="btn-teal px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
              >
                Register
              </button>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeSwitcher compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="w-9 h-9 rounded-full liquid-glass-track flex items-center justify-center text-[#1D272C] dark:text-[#F3F7F7]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Floating iOS 27 Liquid Glass Mobile Sheet */}
      {mobileOpen && (
        <div className="md:hidden mt-2.5 max-w-7xl mx-auto liquid-glass rounded-[26px] p-3.5 space-y-3 pointer-events-auto">
          <nav className="flex flex-col gap-1 text-sm font-medium">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-2.5 rounded-2xl ${
                    isActive
                      ? 'liquid-glass-active text-[#0F6D63] dark:text-[#6CE0D2] font-semibold'
                      : 'text-[#1D272C] dark:text-[#F3F7F7] hover:bg-black/5 dark:hover:bg-white/10'
                  }`
                }
              >
                {item.to === '/contact' ? 'Contact Us' : item.label}
              </NavLink>
            ))}
          </nav>
          <div className="pt-2.5 border-t border-black/8 dark:border-white/10 grid grid-cols-2 gap-2.5">
            {isAuthenticated && authUser ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="btn-teal py-2.5 rounded-full text-sm font-semibold text-center"
                >
                  Open Portal
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void logout();
                  }}
                  className="btn-soft-teal py-2.5 rounded-full text-sm font-semibold"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('login');
                  }}
                  className="btn-soft-teal py-2.5 rounded-full text-sm font-semibold"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('register');
                  }}
                  className="btn-teal py-2.5 rounded-full text-sm font-semibold"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

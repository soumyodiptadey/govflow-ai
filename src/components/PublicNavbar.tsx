import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Shield, X } from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import { ThemeSwitcher } from './ThemeSwitcher';

interface PublicNavbarProps {
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export function PublicNavbar({ onOpenAuth }: PublicNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { authUser, isAuthenticated, logout } = useCivic();

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#252E30]/95 backdrop-blur-md border-b border-[#E6EBED] dark:border-[#384447]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7] whitespace-nowrap shrink-0"
        >
          <span className="w-8 h-8 rounded-xl btn-teal flex items-center justify-center shadow-xs">
            <Shield className="w-4 h-4 text-white" aria-hidden="true" />
          </span>
          <span>GovFlow Ai</span>
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#5C6B73] dark:text-[#A3B1B6]"
        >
          <a
            href="#home"
            className="hover:text-[#263238] dark:hover:text-[#F3F7F7] whitespace-nowrap shrink-0"
          >
            Home
          </a>
          <Link
            to="/services"
            className="hover:text-[#263238] dark:hover:text-[#F3F7F7] whitespace-nowrap shrink-0"
          >
            Services
          </Link>
          <a
            href="#how-it-works"
            className="hover:text-[#263238] dark:hover:text-[#F3F7F7] whitespace-nowrap shrink-0"
          >
            How It Works
          </a>
          <a
            href="#departments"
            className="hover:text-[#263238] dark:hover:text-[#F3F7F7] whitespace-nowrap shrink-0"
          >
            Departments
          </a>
          <a
            href="#about"
            className="hover:text-[#263238] dark:hover:text-[#F3F7F7] whitespace-nowrap shrink-0"
          >
            About Us
          </a>
          <a
            href="#support"
            className="hover:text-[#263238] dark:hover:text-[#F3F7F7] whitespace-nowrap shrink-0"
          >
            Support
          </a>
          <a
            href="#contact"
            className="hover:text-[#263238] dark:hover:text-[#F3F7F7] whitespace-nowrap shrink-0"
          >
            Contact
          </a>
        </nav>

        {/* Zone 3: Theme + Login/Register controls */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <ThemeSwitcher compact />
          {isAuthenticated && authUser ? (
            <>
              <Link
                to="/dashboard"
                className="btn-teal px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0"
              >
                Open Portal ({authUser.fullName.split(' ')[0]})
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                className="px-3.5 py-2 rounded-xl text-sm font-semibold text-[#5C6B73] dark:text-[#A3B1B6] hover:bg-[#F5F7F8] dark:hover:bg-[#2B3436] whitespace-nowrap shrink-0"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-3.5 py-2 rounded-xl text-sm font-semibold text-[#263238] dark:text-[#F3F7F7] hover:bg-[#F5F7F8] dark:hover:bg-[#2B3436] whitespace-nowrap shrink-0"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="btn-teal px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0"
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
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#263238] dark:text-[#F3F7F7] hover:bg-[#F5F7F8] dark:hover:bg-[#2B3436]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E6EBED] dark:border-[#384447] bg-white dark:bg-[#252E30] px-4 py-4 space-y-3">
          <nav className="flex flex-col gap-1 text-sm font-medium">
            <a
              href="#home"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl text-[#263238] dark:text-[#F3F7F7] hover:bg-[#F5F7F8] dark:hover:bg-[#2B3436]"
            >
              Home
            </a>
            <Link
              to="/services"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl text-[#263238] dark:text-[#F3F7F7] hover:bg-[#F5F7F8] dark:hover:bg-[#2B3436]"
            >
              Services
            </Link>
            <a
              href="#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl text-[#263238] dark:text-[#F3F7F7] hover:bg-[#F5F7F8] dark:hover:bg-[#2B3436]"
            >
              How It Works
            </a>
            <a
              href="#departments"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl text-[#263238] dark:text-[#F3F7F7] hover:bg-[#F5F7F8] dark:hover:bg-[#2B3436]"
            >
              Departments
            </a>
            <a
              href="#about"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl text-[#263238] dark:text-[#F3F7F7] hover:bg-[#F5F7F8] dark:hover:bg-[#2B3436]"
            >
              About Us
            </a>
            <a
              href="#support"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl text-[#263238] dark:text-[#F3F7F7] hover:bg-[#F5F7F8] dark:hover:bg-[#2B3436]"
            >
              Support
            </a>
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl text-[#263238] dark:text-[#F3F7F7] hover:bg-[#F5F7F8] dark:hover:bg-[#2B3436]"
            >
              Contact Us
            </a>
          </nav>
          <div className="pt-2 border-t border-[#E6EBED] dark:border-[#384447] grid grid-cols-2 gap-2.5">
            {isAuthenticated && authUser ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="btn-teal py-2.5 rounded-xl text-sm font-semibold text-center"
                >
                  Open Portal
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void logout();
                  }}
                  className="btn-soft-teal py-2.5 rounded-xl text-sm font-semibold"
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
                  className="btn-soft-teal py-2.5 rounded-xl text-sm font-semibold"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('register');
                  }}
                  className="btn-teal py-2.5 rounded-xl text-sm font-semibold"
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

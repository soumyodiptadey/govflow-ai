import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthModal } from './AuthModal';
import { PublicNavbar } from './PublicNavbar';

interface PublicLayoutProps {
  children: React.ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
  const [authModal, setAuthModal] = useState<{ open: boolean; mode: 'login' | 'register' }>({
    open: false,
    mode: 'login',
  });

  return (
    <div className="min-h-screen flex flex-col ios-ambient-canvas text-[#1D272C] dark:text-[#F3F7F7]">
      <PublicNavbar onOpenAuth={(mode) => setAuthModal({ open: true, mode })} />

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#DCE5E9]/70 dark:border-white/10 bg-white/55 dark:bg-[#242E32]/55 backdrop-blur-md py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
          <div className="flex items-center gap-2.5">
            <span className="font-display font-bold text-sm text-[#263238] dark:text-[#F3F7F7]">
              GovFlow Ai
            </span>
            <span aria-hidden="true">·</span>
            <span>One Identity. Every Service. Faster Government.</span>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5">
            <Link to="/services" className="hover:text-[#263238] dark:hover:text-[#F3F7F7]">
              Services
            </Link>
            <Link to="/how-it-works" className="hover:text-[#263238] dark:hover:text-[#F3F7F7]">
              How It Works
            </Link>
            <Link to="/civic-departments" className="hover:text-[#263238] dark:hover:text-[#F3F7F7]">
              Departments
            </Link>
            <Link to="/about" className="hover:text-[#263238] dark:hover:text-[#F3F7F7]">
              About
            </Link>
            <Link to="/support" className="hover:text-[#263238] dark:hover:text-[#F3F7F7]">
              Support
            </Link>
            <Link to="/contact" className="hover:text-[#263238] dark:hover:text-[#F3F7F7]">
              Contact Us
            </Link>
            <Link to="/dashboard" className="hover:text-[#263238] dark:hover:text-[#F3F7F7]">
              Citizen Portal
            </Link>
          </nav>
        </div>
      </footer>

      <AuthModal
        mode={authModal.mode}
        open={authModal.open}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
        onSwitchMode={(mode) => setAuthModal({ open: true, mode })}
      />
    </div>
  );
}

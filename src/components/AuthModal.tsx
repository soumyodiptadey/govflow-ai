import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, User, UserCheck, X } from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import type { UserRole } from '../types/civic';

interface AuthModalProps {
  mode: 'login' | 'register';
  open: boolean;
  onClose: () => void;
  onSwitchMode: (mode: 'login' | 'register') => void;
}

export function AuthModal({ mode, open, onClose, onSwitchMode }: AuthModalProps) {
  const { login } = useCivic();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<UserRole>('citizen');
  const [email, setEmail] = useState('maya.patel@civicmail.demo');
  const [fullName, setFullName] = useState('');
  const [mfaCode, setMfaCode] = useState('482910');
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setEmail(role === 'officer' ? 'd.chen@govflow.gov.demo' : 'maya.patel@civicmail.demo');
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'register' && !fullName.trim()) {
      setError('Please enter your full legal name to register.');
      return;
    }
    if (mfaCode.trim().length < 6) {
      setError('Please enter the 6-digit multi-factor verification code.');
      return;
    }
    login(selectedRole, email);
    onClose();
    navigate(selectedRole === 'officer' ? '/officer' : '/dashboard');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#263238]/40 dark:bg-black/60 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="civic-card w-full max-w-md p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E6EBED] dark:border-[#384447]">
          <div>
            <h2
              id="auth-modal-title"
              className="font-display text-xl font-bold text-[#263238] dark:text-[#F3F7F7]"
            >
              {mode === 'login' ? 'Sign in to GovFlow Ai' : 'Create Unified Civic ID'}
            </h2>
            <p className="mt-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
              Multi-factor protected access with role-based permissions.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#5C6B73] hover:bg-[#F5F7F8] dark:text-[#A3B1B6] dark:hover:bg-[#202729]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F0F4F6] dark:bg-[#202729]">
          <button
            type="button"
            onClick={() => handleRoleSelect('citizen')}
            className={`inline-flex items-center justify-center gap-2 py-2 px-3 rounded-[10px] text-xs font-semibold whitespace-nowrap ${
              selectedRole === 'citizen'
                ? 'bg-white dark:bg-[#323D40] text-[#158479] dark:text-[#6CE0D2] shadow-xs'
                : 'text-[#5C6B73] dark:text-[#A3B1B6]'
            }`}
          >
            <User className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Citizen Portal</span>
          </button>
          <button
            type="button"
            onClick={() => handleRoleSelect('officer')}
            className={`inline-flex items-center justify-center gap-2 py-2 px-3 rounded-[10px] text-xs font-semibold whitespace-nowrap ${
              selectedRole === 'officer'
                ? 'bg-white dark:bg-[#323D40] text-[#158479] dark:text-[#6CE0D2] shadow-xs'
                : 'text-[#5C6B73] dark:text-[#A3B1B6]'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Officer Console</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          {mode === 'register' && (
            <div>
              <label
                htmlFor="auth-fullname"
                className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
              >
                Full Legal Name
              </label>
              <input
                id="auth-fullname"
                type="text"
                placeholder="Maya Patel"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
            >
              {selectedRole === 'officer' ? 'Government Email' : 'Citizen Email'}
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
            />
          </div>

          <div>
            <label
              htmlFor="auth-mfa"
              className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
            >
              Multi-Factor Passcode (Demo pre-filled)
            </label>
            <input
              id="auth-mfa"
              type="text"
              inputMode="numeric"
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono tabular-nums tracking-widest bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#C83E3E] dark:text-[#F48484]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full btn-teal py-2.5 px-4 rounded-xl text-sm font-semibold whitespace-nowrap"
          >
            {mode === 'login'
              ? `Continue to ${selectedRole === 'officer' ? 'Officer Console' : 'Citizen Dashboard'}`
              : 'Verify & Create Civic ID'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#E6EBED] dark:border-[#384447] flex items-center justify-between text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#20B8A9]" aria-hidden="true" />
            MFA & Audit Protected
          </span>
          <button
            type="button"
            onClick={() => onSwitchMode(mode === 'login' ? 'register' : 'login')}
            className="font-semibold text-[#158479] dark:text-[#58D6C7] hover:underline"
          >
            {mode === 'login' ? 'Create account' : 'Sign in instead'}
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2 text-[11px] text-[#5C6B73] dark:text-[#8E9CA2]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#20B8A9] shrink-0" aria-hidden="true" />
          <span>Demo authentication uses deterministic local profiles with zero external PII exposure.</span>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import { supabase } from '../lib/supabase';
import type { UserRole } from '../types/civic';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
  '';
const SUPABASE_PROJECT_REF = SUPABASE_URL.replace(/^https?:\/\//, '').split('.')[0] || '';
const SUPABASE_PROVIDERS_URL = SUPABASE_PROJECT_REF
  ? `https://supabase.com/dashboard/project/${SUPABASE_PROJECT_REF}/auth/providers`
  : 'https://supabase.com/dashboard';
const SUPABASE_CALLBACK_URL = SUPABASE_URL ? `${SUPABASE_URL}/auth/v1/callback` : '';

interface AuthProviderSettings {
  google: boolean;
  phone: boolean;
  email: boolean;
}

interface AuthModalProps {
  mode: 'login' | 'register';
  open: boolean;
  onClose: () => void;
  onSwitchMode: (mode: 'login' | 'register') => void;
}

type AuthChannel = 'email' | 'phone';
type EmailSubMode = 'password' | 'otp';

const COUNTRY_CODES = [
  { code: '+91', label: 'India (+91)' },
  { code: '+1', label: 'US / Canada (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+65', label: 'Singapore (+65)' },
  { code: '+971', label: 'UAE (+971)' },
];

export function AuthModal({ mode, open, onClose, onSwitchMode }: AuthModalProps) {
  const { login, supabaseReady } = useCivic();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<UserRole>('citizen');
  const [channel, setChannel] = useState<AuthChannel>('email');
  const [emailSubMode, setEmailSubMode] = useState<EmailSubMode>('password');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneDigits, setPhoneDigits] = useState('');

  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [providerNotice, setProviderNotice] = useState<'google' | 'phone' | null>(null);
  const [providerSettings, setProviderSettings] = useState<AuthProviderSettings | null>(null);

  const checkProviderSettings = async (): Promise<AuthProviderSettings | null> => {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
        headers: { apikey: SUPABASE_ANON_KEY },
      });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        external?: { google?: boolean; phone?: boolean; email?: boolean };
      };
      const parsed: AuthProviderSettings = {
        google: Boolean(json.external?.google),
        phone: Boolean(json.external?.phone),
        email: json.external?.email !== false,
      };
      setProviderSettings(parsed);
      return parsed;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    if (!open) return;
    setError(null);
    setInfoMessage(null);
    setProviderNotice(null);
    setOtpSent(false);
    setOtpCode('');
    void checkProviderSettings();
  }, [open, mode, channel, emailSubMode]);

  if (!open) return null;

  const destinationRoute = selectedRole === 'officer' ? '/officer' : '/dashboard';

  const handleGoogleLogin = async () => {
    setError(null);
    setInfoMessage(null);
    setProviderNotice(null);
    if (!supabase) {
      setError('Database auth is not configured in this environment.');
      return;
    }
    setLoading(true);
    try {
      const latestSettings = await checkProviderSettings();
      if (latestSettings && !latestSettings.google) {
        setProviderNotice('google');
        return;
      }

      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}${destinationRoute}`,
          skipBrowserRedirect: true,
          queryParams: {
            access_type: 'offline',
            prompt: 'select_account',
          },
        },
      });
      if (oauthError) {
        if (oauthError.message.toLowerCase().includes('provider is not enabled')) {
          setProviderNotice('google');
        } else {
          setError(oauthError.message);
        }
        return;
      }
      if (data?.url) {
        window.location.assign(data.url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start Google sign-in.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!supabase) {
      setError('Database auth is not configured in this environment.');
      return;
    }

    setLoading(true);
    try {
      if (emailSubMode === 'otp') {
        if (!otpSent) {
          const { error: otpError } = await supabase.auth.signInWithOtp({
            email: cleanEmail,
            options: {
              emailRedirectTo: `${window.location.origin}${destinationRoute}`,
              data: {
                full_name: fullName.trim() || cleanEmail.split('@')[0],
                role: selectedRole,
              },
            },
          });
          if (otpError) {
            setError(otpError.message);
          } else {
            setOtpSent(true);
            setInfoMessage(
              `Verification code & magic link sent to ${cleanEmail}. Enter the 6-digit code below or click the email link.`
            );
          }
        } else {
          if (otpCode.trim().length < 6) {
            setError('Enter the 6-digit code sent to your email.');
            return;
          }
          const { data, error: verifyError } = await supabase.auth.verifyOtp({
            email: cleanEmail,
            token: otpCode.trim(),
            type: 'email',
          });
          if (verifyError) {
            setError(verifyError.message);
          } else if (data.session) {
            onClose();
            navigate(destinationRoute);
          }
        }
        return;
      }

      if (mode === 'register') {
        if (!fullName.trim()) {
          setError('Please enter your full legal name to register.');
          return;
        }
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          return;
        }
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}${destinationRoute}`,
            data: {
              full_name: fullName.trim(),
              role: selectedRole,
            },
          },
        });
        if (signUpError) {
          setError(signUpError.message);
        } else if (data.session) {
          onClose();
          navigate(destinationRoute);
        } else {
          setInfoMessage(
            `Account saved to database! Check ${cleanEmail} to confirm your email address, or switch to Email OTP to sign in with a code.`
          );
        }
      } else {
        if (!password) {
          setError('Please enter your password (or switch to Email OTP).');
          return;
        }
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (signInError) {
          setError(signInError.message);
        } else if (data.session) {
          onClose();
          navigate(destinationRoute);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    const cleanedDigits = phoneDigits.replace(/\D/g, '');
    if (cleanedDigits.length < 7) {
      setError('Please enter a valid mobile number.');
      return;
    }
    const fullPhone = `${countryCode}${cleanedDigits}`;

    if (!supabase) {
      setError('Database auth is not configured in this environment.');
      return;
    }

    setLoading(true);
    try {
      if (!otpSent) {
        const latestSettings = await checkProviderSettings();
        if (latestSettings && !latestSettings.phone) {
          setProviderNotice('phone');
          return;
        }
        const { error: phoneError } = await supabase.auth.signInWithOtp({
          phone: fullPhone,
          options: {
            data: {
              full_name: fullName.trim() || `Citizen ${cleanedDigits.slice(-4)}`,
              role: selectedRole,
            },
          },
        });
        if (phoneError) {
          if (
            phoneError.message.toLowerCase().includes('phone') ||
            phoneError.message.toLowerCase().includes('provider') ||
            phoneError.message.toLowerCase().includes('sms')
          ) {
            setError(
              `${phoneError.message}. Enable Phone Auth & SMS provider (e.g. Twilio / MSG91) in Supabase Authentication → Providers → Phone.`
            );
          } else {
            setError(phoneError.message);
          }
        } else {
          setOtpSent(true);
          setInfoMessage(`6-digit SMS OTP sent to ${fullPhone}.`);
        }
      } else {
        if (otpCode.trim().length < 6) {
          setError('Enter the 6-digit OTP sent via SMS.');
          return;
        }
        const { data, error: verifyError } = await supabase.auth.verifyOtp({
          phone: fullPhone,
          token: otpCode.trim(),
          type: 'sms',
        });
        if (verifyError) {
          setError(verifyError.message);
        } else if (data.session) {
          onClose();
          navigate(destinationRoute);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Phone authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFallback = () => {
    login(selectedRole, email.trim() || undefined);
    onClose();
    navigate(destinationRoute);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#263238]/40 dark:bg-black/60 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="civic-card w-full max-w-md p-6 sm:p-7 my-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E6EBED] dark:border-[#384447]">
          <div>
            <h2
              id="auth-modal-title"
              className="font-display text-xl font-bold text-[#263238] dark:text-[#F3F7F7]"
            >
              {mode === 'login' ? 'Sign in to GovFlow Ai' : 'Create Civic Account'}
            </h2>
            <p className="mt-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
              Sign in with Google, Email, or Mobile Number (stored in Postgres).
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

        {/* Role Selector */}
        <div className="mt-4 grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F0F4F6] dark:bg-[#202729]">
          <button
            type="button"
            onClick={() => setSelectedRole('citizen')}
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
            onClick={() => setSelectedRole('officer')}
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

        {/* Google OAuth Button */}
        <div className="mt-4">
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleLogin}
            className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold border border-[#E6EBED] dark:border-[#384447] bg-white dark:bg-[#202729] text-[#263238] dark:text-[#F3F7F7] hover:bg-[#F5F7F8] dark:hover:bg-[#2B3436] inline-flex items-center justify-center gap-2.5 disabled:opacity-60"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>

        {providerNotice === 'google' && (
          <div className="mt-3 p-3.5 rounded-xl bg-[#FFFBEB] dark:bg-[#B45309]/15 border border-[#FDE68A] dark:border-[#92400E] text-xs space-y-2">
            <div className="flex items-start gap-2 text-[#92400E] dark:text-[#FCD34D]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">Google OAuth needs your Client ID &amp; Secret in Supabase</p>
                <p className="mt-0.5 leading-relaxed opacity-90">
                  Enable <strong>Google</strong> in Supabase Auth Providers and paste your Google
                  Cloud OAuth credentials using callback URI:
                </p>
                {SUPABASE_CALLBACK_URL && (
                  <code className="mt-1 block px-2 py-1 rounded bg-white/80 dark:bg-[#202729] font-mono text-[11px] break-all text-[#263238] dark:text-[#F3F7F7]">
                    {SUPABASE_CALLBACK_URL}
                  </code>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pl-6">
              <a
                href={SUPABASE_PROVIDERS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-teal px-3 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <span>Open Supabase Providers</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => void handleGoogleLogin()}
                className="btn-soft-teal px-3 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                <span>Re-check &amp; Retry</span>
              </button>
            </div>
          </div>
        )}

        {providerNotice === 'phone' && (
          <div className="mt-3 p-3.5 rounded-xl bg-[#FFFBEB] dark:bg-[#B45309]/15 border border-[#FDE68A] dark:border-[#92400E] text-xs space-y-2">
            <div className="flex items-start gap-2 text-[#92400E] dark:text-[#FCD34D]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">Phone SMS OTP needs an SMS provider in Supabase</p>
                <p className="mt-0.5 leading-relaxed opacity-90">
                  Enable <strong>Phone</strong> in Supabase Auth Providers with Twilio / MSG91 to
                  deliver SMS OTPs (or use Email / Email OTP right now).
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pl-6">
              <a
                href={SUPABASE_PROVIDERS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-teal px-3 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <span>Open Supabase Phone Settings</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => void checkProviderSettings()}
                className="btn-soft-teal px-3 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                <span>Re-check Status</span>
              </button>
            </div>
          </div>
        )}

        {providerSettings && providerSettings.google && (
          <p className="mt-2 text-[11px] text-[#16803C] dark:text-[#5CD68D] text-center">
            Google OAuth is active and ready.
          </p>
        )}

        <div className="my-4 flex items-center gap-3 text-[11px] text-[#78858B] dark:text-[#8E9CA2]">
          <span className="h-px flex-1 bg-[#E6EBED] dark:bg-[#384447]" />
          <span>or continue with</span>
          <span className="h-px flex-1 bg-[#E6EBED] dark:bg-[#384447]" />
        </div>

        {/* Channel Switch: Email vs Phone */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            type="button"
            onClick={() => setChannel('email')}
            className={`py-2 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 border ${
              channel === 'email'
                ? 'border-[#20B8A9] bg-[#E6F7F5] dark:bg-[#20B8A9]/18 text-[#158479] dark:text-[#6CE0D2]'
                : 'border-[#E6EBED] dark:border-[#384447] text-[#5C6B73] dark:text-[#A3B1B6]'
            }`}
          >
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Email</span>
          </button>
          <button
            type="button"
            onClick={() => setChannel('phone')}
            className={`py-2 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 border ${
              channel === 'phone'
                ? 'border-[#20B8A9] bg-[#E6F7F5] dark:bg-[#20B8A9]/18 text-[#158479] dark:text-[#6CE0D2]'
                : 'border-[#E6EBED] dark:border-[#384447] text-[#5C6B73] dark:text-[#A3B1B6]'
            }`}
          >
            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Phone Number</span>
          </button>
        </div>

        {channel === 'email' ? (
          <form onSubmit={handleEmailSubmit} className="space-y-3.5" noValidate>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#5C6B73] dark:text-[#A3B1B6]">Method:</span>
              <div className="inline-flex gap-3">
                <button
                  type="button"
                  onClick={() => setEmailSubMode('password')}
                  className={`font-semibold ${
                    emailSubMode === 'password'
                      ? 'text-[#158479] dark:text-[#58D6C7] underline'
                      : 'text-[#5C6B73] dark:text-[#A3B1B6]'
                  }`}
                >
                  Password
                </button>
                <button
                  type="button"
                  onClick={() => setEmailSubMode('otp')}
                  className={`font-semibold ${
                    emailSubMode === 'otp'
                      ? 'text-[#158479] dark:text-[#58D6C7] underline'
                      : 'text-[#5C6B73] dark:text-[#A3B1B6]'
                  }`}
                >
                  Email OTP / Link
                </button>
              </div>
            </div>

            {(mode === 'register' || emailSubMode === 'otp') && (
              <div>
                <label
                  htmlFor="auth-fullname"
                  className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
                >
                  Full Legal Name {emailSubMode === 'otp' && mode === 'login' ? '(Optional)' : ''}
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  placeholder="e.g., Aarav Sharma"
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
                {selectedRole === 'officer' ? 'Government Email' : 'Email Address'}
              </label>
              <input
                id="auth-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
              />
            </div>

            {emailSubMode === 'password' && (
              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
                >
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
                />
              </div>
            )}

            {emailSubMode === 'otp' && otpSent && (
              <div>
                <label
                  htmlFor="auth-email-otp"
                  className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
                >
                  6-Digit Email Verification Code
                </label>
                <input
                  id="auth-email-otp"
                  type="text"
                  inputMode="numeric"
                  placeholder="123456"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono tabular-nums tracking-widest bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
                />
              </div>
            )}

            {infoMessage && (
              <div className="p-3 rounded-xl bg-[#ECFDF3] dark:bg-[#16803C]/15 border border-[#C6F0D6] dark:border-[#236B3D] text-xs text-[#16803C] dark:text-[#5CD68D] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{infoMessage}</span>
              </div>
            )}

            {error && (
              <p role="alert" className="text-xs font-medium text-[#C83E3E] dark:text-[#F48484]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-teal py-2.5 px-4 rounded-xl text-sm font-semibold whitespace-nowrap inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>
                {emailSubMode === 'otp'
                  ? otpSent
                    ? 'Verify Code & Sign In'
                    : 'Send Email Verification Code'
                  : mode === 'login'
                    ? 'Sign In with Email'
                    : 'Create Account'}
              </span>
            </button>
          </form>
        ) : (
          <form onSubmit={handlePhoneSubmit} className="space-y-3.5" noValidate>
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-phone-fullname"
                  className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
                >
                  Full Legal Name
                </label>
                <input
                  id="auth-phone-fullname"
                  type="text"
                  placeholder="e.g., Priya Nair"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-phone-number"
                className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
              >
                Mobile Number
              </label>
              <div className="flex gap-2">
                <select
                  aria-label="Country dialing code"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="px-2.5 py-2.5 rounded-xl text-xs font-semibold bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <input
                  id="auth-phone-number"
                  type="tel"
                  inputMode="tel"
                  placeholder="9876543210"
                  value={phoneDigits}
                  onChange={(e) => setPhoneDigits(e.target.value)}
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl text-sm font-mono bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
                />
              </div>
            </div>

            {otpSent && (
              <div>
                <label
                  htmlFor="auth-phone-otp"
                  className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
                >
                  6-Digit SMS OTP
                </label>
                <input
                  id="auth-phone-otp"
                  type="text"
                  inputMode="numeric"
                  placeholder="123456"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono tabular-nums tracking-widest bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
                />
              </div>
            )}

            {infoMessage && (
              <div className="p-3 rounded-xl bg-[#ECFDF3] dark:bg-[#16803C]/15 border border-[#C6F0D6] dark:border-[#236B3D] text-xs text-[#16803C] dark:text-[#5CD68D] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{infoMessage}</span>
              </div>
            )}

            {error && (
              <p role="alert" className="text-xs font-medium text-[#C83E3E] dark:text-[#F48484]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-teal py-2.5 px-4 rounded-xl text-sm font-semibold whitespace-nowrap inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{otpSent ? 'Verify OTP & Sign In' : 'Send SMS OTP'}</span>
            </button>
          </form>
        )}

        <div className="mt-5 pt-4 border-t border-[#E6EBED] dark:border-[#384447] flex items-center justify-between text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#20B8A9]" aria-hidden="true" />
            {supabaseReady ? 'Supabase Postgres Auth' : 'Local Demo Auth'}
          </span>
          <button
            type="button"
            onClick={() => onSwitchMode(mode === 'login' ? 'register' : 'login')}
            className="font-semibold text-[#158479] dark:text-[#58D6C7] hover:underline"
          >
            {mode === 'login' ? 'Create account' : 'Sign in instead'}
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-[#5C6B73] dark:text-[#8E9CA2]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#20B8A9] shrink-0" aria-hidden="true" />
            <span>Need a quick preview?</span>
          </span>
          <button
            type="button"
            onClick={handleDemoFallback}
            className="font-semibold text-[#158479] dark:text-[#58D6C7] hover:underline whitespace-nowrap"
          >
            Continue in Demo Mode →
          </button>
        </div>
      </div>
    </div>
  );
}

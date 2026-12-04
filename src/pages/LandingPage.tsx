import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  Lock,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { AuthModal } from '../components/AuthModal';
import { PublicNavbar } from '../components/PublicNavbar';
import { useCivic } from '../context/CivicContext';
import { ASSET_PATHS, LANDING_DEMO_METRICS } from '../data/mockData';

const QUICK_SEARCH_CHIPS = [
  'Income Certificate',
  'Driving Licence Renewal',
  'Business Permit',
  'Healthcare Coverage',
];

export function LandingPage() {
  const { departments, login } = useCivic();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [authModal, setAuthModal] = useState<{ open: boolean; mode: 'login' | 'register' }>({
    open: false,
    mode: 'login',
  });
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [vaultImgFailed, setVaultImgFailed] = useState(false);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/services?q=${encodeURIComponent(q)}` : '/services');
  };

  return (
    <div id="home" className="min-h-screen bg-[#F5F7F8] dark:bg-[#202729] text-[#263238] dark:text-[#F3F7F7]">
      <PublicNavbar
        onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
      />

      <main>
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <p className="text-xs font-semibold tracking-wide text-[#0F6D63] dark:text-[#58D6C7]">
              Unified Digital Public Infrastructure · Privacy-First AI
            </p>

            <h1
              className="font-display font-extrabold tracking-tight text-[#263238] dark:text-[#F3F7F7] leading-[1.08]"
              style={{
                fontSize: 'clamp(2.25rem, 4.1vw, 3.65rem)',
                textWrap: 'balance',
              }}
            >
              Government Services, Simplified by AI.
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6] max-w-2xl">
              One secure identity. Smarter applications. Faster approvals. Experience a new
              generation of accessible and intelligent government services.
            </p>

            {/* Prominent AI-Powered Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="civic-card p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl"
              role="search"
              aria-label="Search government services"
            >
              <div className="flex items-center gap-3 flex-1 px-3 py-2">
                <Search className="w-5 h-5 text-[#20B8A9] shrink-0" aria-hidden="true" />
                <label htmlFor="hero-service-search" className="sr-only">
                  What government service are you looking for?
                </label>
                <input
                  id="hero-service-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="What government service are you looking for?"
                  className="w-full bg-transparent text-sm sm:text-[15px] text-[#263238] dark:text-[#F3F7F7] placeholder:text-[#78858B] dark:placeholder:text-[#8E9CA2] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="btn-teal px-5 py-3 rounded-2xl text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Find Service</span>
              </button>
            </form>

            {/* Quick Service Shortcuts */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
              <span>Popular searches:</span>
              {QUICK_SEARCH_CHIPS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => navigate(`/services?q=${encodeURIComponent(term)}`)}
                  className="font-medium text-[#0F6D63] dark:text-[#58D6C7] hover:underline whitespace-nowrap"
                >
                  {term}
                </button>
              ))}
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/services"
                className="btn-teal inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold whitespace-nowrap"
              >
                <span>Explore Services</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  login('citizen');
                  navigate('/dashboard');
                }}
                className="btn-soft-teal inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold whitespace-nowrap"
              >
                <span>Citizen Login</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  login('officer');
                  navigate('/officer');
                }}
                className="px-4 py-3 rounded-2xl text-sm font-semibold text-[#5C6B73] dark:text-[#A3B1B6] hover:text-[#263238] dark:hover:text-[#F3F7F7] whitespace-nowrap"
              >
                Officer Console →
              </button>
            </div>

            {/* Trust Indicators */}
            <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#20B8A9]" aria-hidden="true" />
                End-to-end encrypted vault
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#20B8A9]" aria-hidden="true" />
                Consent-based department sharing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-[#20B8A9]" aria-hidden="true" />
                Authorized human officer decisions
              </span>
            </div>
          </div>

          {/* Right Column: Modern Architectural Civic Illustration */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="civic-card overflow-hidden flex-1 flex flex-col justify-between p-3 sm:p-4">
              <div className="relative flex-1 min-h-[260px] lg:min-h-[340px] rounded-[16px] overflow-hidden bg-[#EEF2F4] dark:bg-[#202729]">
                {!heroImgFailed ? (
                  <img
                    src={ASSET_PATHS.heroIllustration}
                    alt="Connected digital government services layered architecture with translucent civic modules and mint-teal links"
                    referrerPolicy="no-referrer"
                    decoding="async"
                    fetchPriority="high"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <Shield className="w-12 h-12 text-[#20B8A9] mb-3" />
                    <p className="font-display font-bold text-[#263238] dark:text-[#F3F7F7]">
                      Interoperable Civic Architecture
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-4 px-2 pb-1 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#263238] dark:text-[#F3F7F7]">
                    AI Assistant Guided Filing
                  </p>
                  <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                    Check eligibility & required documents in seconds
                  </p>
                </div>
                <Link
                  to="/assistant"
                  className="btn-soft-teal inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Ask AI</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Demo Impact Statistics Strip */}
        <div className="mt-12 lg:mt-16">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-xs font-semibold text-[#5C6B73] dark:text-[#A3B1B6]">
              Platform Impact Benchmarks (Demonstration Data)
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {LANDING_DEMO_METRICS.map((metric) => (
              <div key={metric.label} className="civic-card p-6">
                <div className="font-display text-3xl font-extrabold tracking-tight text-[#263238] dark:text-[#F3F7F7] tabular-nums">
                  {metric.value}
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#263238] dark:text-[#F3F7F7]">
                  {metric.label}
                </p>
                <p className="mt-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                  {metric.context}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="border-t border-[#E6EBED] dark:border-[#384447] bg-white dark:bg-[#252E30] py-16 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
              How GovFlow Ai Works
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
              From first enquiry to officer approval without repetitive paperwork.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[
              {
                step: '01. Verify Identity Once',
                title: 'Encrypted Reusable Civic Vault',
                body: 'Complete identity and address verification once. Reuse verified records across eligible departments only when you grant explicit per-request consent.',
                linkLabel: 'Inspect Identity Vault',
                to: '/identity',
              },
              {
                step: '02. AI Rule Pre-Validation',
                title: 'Instant Completeness & Eligibility Check',
                body: 'Our verification engine checks documents, detects missing attachments or duplicate filings, and verifies statutory criteria before submission reaches an officer.',
                linkLabel: 'View Verification Engine',
                to: '/verification',
              },
              {
                step: '03. Authorized Human Review',
                title: 'Transparent Officer Adjudication',
                body: 'Government officers receive a clear AI-generated dossier to request clarifications, record decisions with reasons, and issue digitally signed certificates.',
                linkLabel: 'Explore Officer Console',
                to: '/officer',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-7 rounded-[20px] bg-[#F5F7F8] dark:bg-[#2B3436] border border-[#E6EBED] dark:border-[#384447] flex flex-col justify-between gap-6"
              >
                <div>
                  <p className="text-xs font-mono font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                    {item.step}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
                    {item.body}
                  </p>
                </div>
                <Link
                  to={item.to}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F6D63] dark:text-[#58D6C7] hover:underline whitespace-nowrap"
                >
                  <span>{item.linkLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Connected Departments Section */}
      <section id="departments" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
              Interoperable Departments
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
              Six connected ministries operating on one unified standard.
            </h2>
          </div>
          <Link
            to="/departments"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F6D63] dark:text-[#58D6C7] hover:underline whitespace-nowrap"
          >
            <span>Open Department Management</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {departments.map((dept) => (
            <div key={dept.id} className="civic-card p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E6F7F5] dark:bg-[#20B8A9]/15 text-[#0F6D63] dark:text-[#58D6C7] flex items-center justify-center">
                    <Building2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#5C6B73] dark:text-[#A3B1B6]">
                    SLA: {dept.slaDays} days
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7]">
                  {dept.name}
                </h3>
                <p className="mt-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                  Lead: {dept.headOfficer} · {dept.eligibilityRules.length} automated policy checks
                </p>
              </div>
              <div className="pt-3 border-t border-[#E6EBED] dark:border-[#384447] flex items-center justify-between text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                <span>{dept.interdeptSharingMode}</span>
                <Link
                  to="/services"
                  className="font-semibold text-[#0F6D63] dark:text-[#58D6C7] hover:underline whitespace-nowrap"
                >
                  Services
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* About & Privacy-First Governance Section */}
      <section
        id="about"
        className="border-t border-[#E6EBED] dark:border-[#384447] bg-white dark:bg-[#252E30] py-16 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-[22px] overflow-hidden border border-[#E6EBED] dark:border-[#384447] bg-[#F5F7F8] dark:bg-[#202729] aspect-[4/3]">
              {!vaultImgFailed ? (
                <img
                  src={ASSET_PATHS.identityVaultVisual}
                  alt="GovFlow Ai hardware-inspired frosted glass biometric identity security shield"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  onError={() => setVaultImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ShieldCheck className="w-12 h-12 text-[#20B8A9]" />
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
              Security, Privacy & Human Oversight
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
              Designed for public trust—never opaque automation.
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
              Verifying your identity on GovFlow Ai never automatically shares data between
              departments. Every record is masked by default, encrypted at rest, and audited on
              access—while high-impact approvals always remain under authorized human officer
              accountability.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              {[
                'Masked citizen identifiers & minimal data exposure',
                'Granular, revocable departmental sharing consents',
                'Immutable access audit trail for every read & decision',
                'Human officer authority on all final approvals & denials',
              ].map((point) => (
                <div key={point} className="flex items-start gap-2.5 text-sm text-[#263238] dark:text-[#DCE4E6]">
                  <CheckCircle2 className="w-4 h-4 text-[#20B8A9] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E6EBED] dark:border-[#384447] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
          <div className="flex items-center gap-2.5">
            <span className="font-display font-bold text-sm text-[#263238] dark:text-[#F3F7F7]">
              GovFlow Ai
            </span>
            <span aria-hidden="true">·</span>
            <span>One Identity. Every Service. Faster Government.</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/services" className="hover:text-[#263238] dark:hover:text-[#F3F7F7]">
              Services
            </Link>
            <Link to="/dashboard" className="hover:text-[#263238] dark:hover:text-[#F3F7F7]">
              Citizen Portal
            </Link>
            <Link to="/officer" className="hover:text-[#263238] dark:hover:text-[#F3F7F7]">
              Officer Console
            </Link>
            <Link to="/identity" className="hover:text-[#263238] dark:hover:text-[#F3F7F7]">
              Privacy & Consent
            </Link>
          </div>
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

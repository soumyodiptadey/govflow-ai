import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Building2,
  Code2,
  LifeBuoy,
  Lock,
  Mail,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Workflow,
} from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { useCivic } from '../context/CivicContext';
import { ASSET_PATHS, LANDING_DEMO_METRICS } from '../data/mockData';

const QUICK_SEARCH_CHIPS = [
  'Income Certificate',
  'Driving Licence Renewal',
  'Business Permit',
  'Healthcare Coverage',
];

const QUICK_PAGE_CARDS = [
  {
    to: '/how-it-works',
    title: 'How It Works',
    description: '3-step AI verification workflow, Privacy Vault & human oversight.',
    icon: Workflow,
  },
  {
    to: '/civic-departments',
    title: 'Departments',
    description: 'Explore 6 interoperable ministries, SLAs & consent policies.',
    icon: Building2,
  },
  {
    to: '/about',
    title: 'About Us',
    description: 'Meet Soumyadipta Dey, developer journey & verified platform stack.',
    icon: Code2,
  },
  {
    to: '/support',
    title: 'WAPA Support',
    description: 'Instant helpdesk triage, OTP/login troubleshooting & support tickets.',
    icon: LifeBuoy,
  },
  {
    to: '/contact',
    title: 'Contact Us',
    description: 'Connect directly via Email, GitHub, and LinkedIn.',
    icon: Mail,
  },
];

export function LandingPage() {
  const { login } = useCivic();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/services?q=${encodeURIComponent(q)}` : '/services');
  };

  return (
    <PublicLayout>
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

            {/* Floating iOS 27 Liquid Glass Search Island */}
            <form
              onSubmit={handleHeroSearch}
              className="liquid-glass rounded-[26px] sm:rounded-full p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl"
              role="search"
              aria-label="Search government services"
            >
              <div className="flex items-center gap-3 flex-1 px-3.5 py-2">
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
                  className="w-full bg-transparent text-sm sm:text-[15px] text-[#1D272C] dark:text-[#F3F7F7] placeholder:text-[#6B7A82] dark:placeholder:text-[#8E9CA2] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="btn-teal px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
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
                className="btn-teal inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold whitespace-nowrap"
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
                className="btn-soft-teal inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold whitespace-nowrap"
              >
                <span>Citizen Login</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  login('officer');
                  navigate('/officer');
                }}
                className="px-4 py-3 rounded-full text-sm font-semibold text-[#55646C] dark:text-[#A3B1B6] hover:text-[#1D272C] dark:hover:text-[#F3F7F7] whitespace-nowrap"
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
                    Check eligibility &amp; required documents in seconds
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

        {/* Quick Interface Directory */}
        <div className="mt-12 lg:mt-16">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-xs font-semibold text-[#5C6B73] dark:text-[#A3B1B6]">
              Explore Dedicated Platform Sections
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {QUICK_PAGE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.to}
                  to={card.to}
                  className="civic-card p-5 flex flex-col justify-between gap-4 hover:border-[#20B8A9]/60"
                >
                  <div className="space-y-2.5">
                    <span className="w-9 h-9 rounded-xl bg-[#E6F7F5] dark:bg-[#20B8A9]/15 text-[#0F6D63] dark:text-[#58D6C7] flex items-center justify-center">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-sm font-bold text-[#263238] dark:text-[#F3F7F7]">
                      {card.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
                      {card.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                    <span>Open page</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

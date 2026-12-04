import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { ASSET_PATHS } from '../data/mockData';

export function HowItWorksPage() {
  const [vaultImgFailed, setVaultImgFailed] = useState(false);

  return (
    <PublicLayout>
      {/* Workflow Steps */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="max-w-2xl space-y-2.5">
          <p className="text-xs font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
            How GovFlow Ai Works
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
            From first enquiry to officer approval without repetitive paperwork.
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
            Three transparent stages turn slow multi-office errands into verified digital submissions.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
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
              className="civic-card p-7 flex flex-col justify-between gap-6"
            >
              <div>
                <p className="text-xs font-mono font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                  {item.step}
                </p>
                <h2 className="mt-2 font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7]">
                  {item.title}
                </h2>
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
      </section>

      {/* Privacy-First Governance */}
      <section className="border-t border-[#E6EBED] dark:border-[#384447] bg-white dark:bg-[#252E30] py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-[22px] overflow-hidden border border-[#E6EBED] dark:border-[#384447] bg-[#F5F7F8] dark:bg-[#202729] aspect-[4/3]">
              {!vaultImgFailed ? (
                <img
                  src={ASSET_PATHS.identityVaultVisual}
                  alt="GovFlow Ai hardware-inspired frosted glass biometric identity security shield"
                  referrerPolicy="no-referrer"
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
              Security, Privacy &amp; Human Oversight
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
                  <CheckCircle2 className="w-4 h-4 text-[#0F6D63] dark:text-[#58D6C7] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

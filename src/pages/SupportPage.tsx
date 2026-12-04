import { useState } from 'react';
import { Clock, Headphones, LifeBuoy, MessageSquare } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { WapaSupportAssistant } from '../components/WapaSupportAssistant';

export function SupportPage() {
  const [wapaPrompt, setWapaPrompt] = useState<{ id: number; text: string } | null>(null);

  const triggerWapaQuestion = (text: string) => {
    setWapaPrompt({ id: Date.now(), text });
  };

  return (
    <PublicLayout>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Helpdesk Overview & Quick Topics */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wide text-[#0F6D63] dark:text-[#58D6C7]">
                24/7 Citizen Support · WAPA Helpdesk
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
                Always-on help with the WAPA Support Assistant.
              </h1>
              <p className="text-sm sm:text-base leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
                Whether you are checking a live application status, troubleshooting Google sign-in or SMS OTP
                delivery, verifying INR fees, or locating an official{' '}
                <code className="font-mono text-xs">.gov.in</code> portal, WAPA guides you instantly—and escalates
                complex cases directly to our team.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              <div className="civic-card p-4 flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#E6F7F5] dark:bg-[#20B8A9]/15 text-[#0F6D63] dark:text-[#58D6C7] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-sm font-bold text-[#263238] dark:text-[#F3F7F7]">
                    Instant AI Triage
                  </h2>
                  <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6] mt-0.5 leading-relaxed">
                    Under-2-second guidance on eligibility, document vault uploads, and reference tracking.
                  </p>
                </div>
              </div>

              <div className="civic-card p-4 flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#E6F7F5] dark:bg-[#20B8A9]/15 text-[#0F6D63] dark:text-[#58D6C7] flex items-center justify-center shrink-0">
                  <Headphones className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-sm font-bold text-[#263238] dark:text-[#F3F7F7]">
                    Human Escalation &amp; Tickets
                  </h2>
                  <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6] mt-0.5 leading-relaxed">
                    Need manual review? Switch to Raise Ticket inside WAPA to generate a priority{' '}
                    <code className="font-mono text-[11px]">WAPA-SUP</code> ID.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5C6B73] dark:text-[#A3B1B6]">
                <LifeBuoy className="w-3.5 h-3.5 text-[#0F6D63] dark:text-[#58D6C7]" aria-hidden="true" />
                <span>Popular Support Topics</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  'Google login or Phone OTP help',
                  'How do I verify my identity & upload a profile photo?',
                  'Official .gov.in portal & INR fees',
                  'Raise a support ticket',
                ].map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => triggerWapaQuestion(topic)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-[#252E30] text-[#0F6D63] dark:text-[#58D6C7] border border-[#DCE4E7] dark:border-[#384447] hover:bg-[#E6F7F5] dark:hover:bg-[#20B8A9]/15"
                  >
                    <MessageSquare className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{topic}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive WAPA Support Assistant */}
          <div className="lg:col-span-7">
            <WapaSupportAssistant externalPrompt={wapaPrompt} />
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

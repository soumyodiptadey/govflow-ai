import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';

export function ContactPage() {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard?.writeText('soumyodiptadey20@gmail.com');
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <PublicLayout>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold tracking-wide text-[#0F6D63] dark:text-[#58D6C7]">
            Contact Us · Connect Directly
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
            Get in Touch with Soumyadipta Dey
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
            Have feedback on GovFlow Ai, questions about the codebase, or collaboration inquiries? Reach out directly
            via email, explore the source code on GitHub, or connect on LinkedIn.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Email Card */}
          <div className="civic-card p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#E6F7F5] dark:bg-[#20B8A9]/15 text-[#0F6D63] dark:text-[#58D6C7] flex items-center justify-center">
                <Mail className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7]">
                  Email
                </h2>
                <p className="mt-1 text-[13px] font-mono text-[#5C6B73] dark:text-[#A3B1B6] break-words">
                  soumyodiptadey20@gmail.com
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="mailto:soumyodiptadey20@gmail.com"
                className="btn-teal px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <span>Send Email</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                className="btn-soft-teal px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* GitHub Card */}
          <div className="civic-card p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#E6F7F5] dark:bg-[#20B8A9]/15 text-[#0F6D63] dark:text-[#58D6C7] flex items-center justify-center">
                <Github className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7]">
                  GitHub
                </h2>
                <p className="mt-1 text-[13px] font-mono text-[#5C6B73] dark:text-[#A3B1B6] break-words">
                  github.com/soumyodiptadey
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="https://github.com/soumyodiptadey"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-teal px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <span>GitHub Profile</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://github.com/soumyodiptadey/govflow-ai"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-soft-teal px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <span>View Repo</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* LinkedIn Card */}
          <div className="civic-card p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#E6F7F5] dark:bg-[#20B8A9]/15 text-[#0F6D63] dark:text-[#58D6C7] flex items-center justify-center">
                <Linkedin className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7]">
                  LinkedIn
                </h2>
                <p className="mt-1 text-[13px] font-mono text-[#5C6B73] dark:text-[#A3B1B6] break-words">
                  linkedin.com/in/soumyadipta-dey-023a5b2a9
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="https://www.linkedin.com/in/soumyadipta-dey-023a5b2a9"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-teal px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <span>Connect on LinkedIn</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

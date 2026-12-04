import { CheckCircle2, Code2, Cpu, Heart, Layers, Server } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';

const CREATOR_INTERESTS = [
  'Digital Public Infrastructure',
  'Human-Centered AI Systems',
  'Full-Stack Web Architecture',
  'Clean UI/UX Craftsmanship',
  'Performance & Accessibility',
];

const CREATOR_SKILLS = [
  'TypeScript & React 19 UI Systems',
  'Serverless APIs & OAuth 2.0 Security',
  'PostgreSQL Schema & Auth Engineering',
  'Responsive Design & Dark Mode Polish',
  'Technical SEO & WCAG AA Compliance',
  'Automated Testing & Production Ops',
];

const WEBSITE_TECH_STACK = [
  {
    title: 'Languages & Styling',
    icon: Code2,
    items: ['TypeScript 7', 'JavaScript (ESM)', 'HTML5', 'CSS3', 'PostgreSQL SQL', 'Tailwind CSS v4'],
  },
  {
    title: 'Frontend & Data Viz',
    icon: Layers,
    items: ['React 19', 'React Router 7', 'Recharts', 'Lucide Icons'],
  },
  {
    title: 'Backend, Auth & Database',
    icon: Server,
    items: [
      'Node.js 22',
      'Vercel Functions',
      'Supabase Auth & Storage',
      'PostgreSQL (pg)',
      'Google OAuth 2.0',
      'SMS OTP (Twilio / Fast2SMS / MSG91)',
    ],
  },
  {
    title: 'Build, QA & Deployment',
    icon: Cpu,
    items: ['Vite 8', 'esbuild', 'tsx & node:test', 'Vercel Hosting & Edge Headers'],
  },
];

export function AboutPage() {
  return (
    <PublicLayout>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
        {/* Header */}
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold tracking-wide text-[#0F6D63] dark:text-[#58D6C7]">
            About the Creator · Engineering &amp; Vision
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
            Meet Soumyadipta Dey
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
            Hi, I&apos;m <span className="font-semibold text-[#263238] dark:text-[#F3F7F7]">Soumyadipta Dey</span> — a
            full-stack developer and product builder who believes software should feel calm, trustworthy, and
            genuinely helpful in moments that matter. GovFlow Ai was born from the conviction that everyday public
            services deserve thoughtful engineering, zero friction, and human warmth.
          </p>
        </div>

        {/* Story + Personal Profile Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Profile, Interests & Skills */}
          <aside className="lg:col-span-5 civic-card p-6 sm:p-7 space-y-6">
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-2xl btn-teal flex items-center justify-center font-display text-lg font-extrabold tracking-tight shadow-xs shrink-0"
                aria-hidden="true"
              >
                SD
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7]">
                  Soumyadipta Dey
                </h2>
                <p className="text-xs font-medium text-[#0F6D63] dark:text-[#58D6C7]">
                  Full-Stack Developer &amp; Systems Architect · India
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
              I enjoy bridging clean interface craft with resilient backend systems — taking an ambitious civic idea
              from rough sketch and database schema all the way to a fast, accessible production experience.
            </p>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5C6B73] dark:text-[#A3B1B6]">
                Interests &amp; Focus
              </h3>
              <div className="flex flex-wrap gap-2">
                {CREATOR_INTERESTS.map((interest) => (
                  <span
                    key={interest}
                    className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-[#E6F7F5] text-[#0F6D63] dark:bg-[#20B8A9]/15 dark:text-[#58D6C7]"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-1 border-t border-[#E6EBED] dark:border-[#384447]">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5C6B73] dark:text-[#A3B1B6] pt-2">
                Core Skills
              </h3>
              <ul className="space-y-2">
                {CREATOR_SKILLS.map((skill) => (
                  <li
                    key={skill}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-[#263238] dark:text-[#DCE4E6]"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[#0F6D63] dark:text-[#58D6C7] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Right Column: Developer Journey + Actual Tech Stack */}
          <div className="lg:col-span-7 space-y-6">
            <div className="civic-card p-6 sm:p-7 space-y-3">
              <p className="text-xs font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                The Journey
              </p>
              <h2 className="font-display text-xl font-bold text-[#263238] dark:text-[#F3F7F7]">
                From late-night debugging to citizen-first engineering
              </h2>
              <p className="text-sm leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
                My journey as a developer started with curiosity — dissecting how web pages render, how APIs secure
                trust between a browser and a database, and why small details make software feel effortless. Along the
                way, late nights tracking edge-case bugs, wiring authentication flows, tuning typography, and
                refactoring complex state taught me that great products aren&apos;t built overnight.
              </p>
              <p className="text-sm leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
                Together with my team, I designed GovFlow Ai to unify identity verification, eligibility checks in INR,
                direct official <code className="font-mono text-xs">.gov.in</code> portal routing, and real-time
                application tracking into one cohesive platform — never settling until every route, query, and pixel
                held up in production.
              </p>
            </div>

            <div className="civic-card p-6 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                    Architecture &amp; Craft
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7]">
                    Technologies Powering GovFlow Ai
                  </h2>
                </div>
                <span className="text-[11px] font-mono font-medium px-2.5 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#202729] text-[#5C6B73] dark:text-[#A3B1B6] border border-[#E6EBED] dark:border-[#384447]">
                  Verified from source
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {WEBSITE_TECH_STACK.map((group) => {
                  const Icon = group.icon;
                  return (
                    <div
                      key={group.title}
                      className="rounded-[16px] border border-[#E6EBED] dark:border-[#384447] bg-[#F9FBFC] dark:bg-[#252E30] p-4 space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-[#E6F7F5] dark:bg-[#20B8A9]/15 text-[#0F6D63] dark:text-[#58D6C7] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <h3 className="font-display text-sm font-bold text-[#263238] dark:text-[#F3F7F7]">
                          {group.title}
                        </h3>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {group.items.map((item) => (
                          <span
                            key={item}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white dark:bg-[#2B3436] text-[#263238] dark:text-[#DCE4E6] border border-[#E6EBED] dark:border-[#384447]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Personal Dedication Line */}
        <div className="rounded-[22px] border border-[#CBECE7] dark:border-[#20B8A9]/30 bg-gradient-to-br from-white via-[#F6FBFA] to-[#E8F7F5] dark:from-[#252E30] dark:via-[#252E30] dark:to-[#20B8A9]/12 px-6 py-8 sm:px-10 text-center space-y-3 shadow-xs">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#E6F7F5] dark:bg-[#20B8A9]/20 text-[#0F6D63] dark:text-[#58D6C7] mx-auto">
            <Heart className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="font-display text-base sm:text-lg font-semibold leading-relaxed text-[#263238] dark:text-[#F3F7F7] max-w-3xl mx-auto">
            &ldquo;Crafted with passion, dedication, and countless hours of hard work. Built by Soumyadipta Dey and his
            team, with a vision to turn ideas into something extraordinary.&rdquo;
          </p>
        </div>
      </section>
    </PublicLayout>
  );
}

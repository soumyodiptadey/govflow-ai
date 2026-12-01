import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileWarning,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { ApplicationStatusText } from '../components/StatusIndicator';
import { useCivic } from '../context/CivicContext';

export function AIVerificationPage() {
  const { applications, reRunAIVerification } = useCivic();
  const [selectedId, setSelectedId] = useState<string>(applications[0]?.id ?? '');
  const [justRan, setJustRan] = useState(false);

  const selectedApp =
    applications.find((a) => a.id === selectedId) ?? applications[0] ?? null;

  const handleReRun = () => {
    if (!selectedApp) return;
    reRunAIVerification(selectedApp.id);
    setJustRan(true);
    setTimeout(() => setJustRan(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
            AI Application Verification Engine
          </h1>
          <p className="mt-1 text-sm text-[#5C6B73] dark:text-[#A3B1B6]">
            Automated document validation, duplicate screening, rule checks, and human officer decision dossiers.
          </p>
        </div>

        <Link
          to="/officer"
          className="btn-soft-teal inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap self-start sm:self-auto"
        >
          <UserCheck className="w-4 h-4" aria-hidden="true" />
          <span>Open Officer Review Queue</span>
        </Link>
      </div>

      {/* Human-in-the-Loop Governance Notice */}
      <div className="civic-card p-4 flex items-start gap-3.5 bg-[#E8F7F5]/60 dark:bg-[#20B8A9]/10">
        <ShieldAlert className="w-5 h-5 text-[#158479] dark:text-[#58D6C7] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-[#263238] dark:text-[#DCE4E6]">
          <strong>Human Oversight Policy:</strong> The AI Verification Engine assists officers by
          checking completeness, missing documents, duplicates, and statutory rules. Final approvals,
          rejections, and exceptions always require review and authorization by a designated human
          government officer.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Application Selector List */}
        <section className="lg:col-span-4 civic-card p-4 space-y-2">
          <h2 className="px-2 pt-1 pb-2 font-display text-sm font-bold text-[#263238] dark:text-[#F3F7F7]">
            Evaluated Applications ({applications.length})
          </h2>
          <div className="space-y-1.5">
            {applications.map((app) => {
              const active = app.id === selectedApp?.id;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => setSelectedId(app.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-colors ${
                    active
                      ? 'bg-[#E6F7F5]/80 dark:bg-[#20B8A9]/18 border-[#20B8A9]/50'
                      : 'bg-white dark:bg-[#202729] border-[#E6EBED] dark:border-[#384447] hover:border-[#20B8A9]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-[#158479] dark:text-[#58D6C7]">
                      {app.id}
                    </span>
                    <span className="text-xs font-mono font-bold tabular-nums text-[#263238] dark:text-[#F3F7F7]">
                      {app.aiReport.completenessScore}%
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#263238] dark:text-[#F3F7F7] truncate">
                    {app.serviceName}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#5C6B73] dark:text-[#A3B1B6] truncate">
                      {app.citizenName}
                    </span>
                    <ApplicationStatusText status={app.status} />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Detailed AI Verification Dossier */}
        {selectedApp && (
          <section className="lg:col-span-8 space-y-6">
            <div className="civic-card p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E6EBED] dark:border-[#384447]">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                    <span className="font-mono font-semibold text-[#158479] dark:text-[#58D6C7]">
                      {selectedApp.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedApp.departmentName}</span>
                    <span aria-hidden="true">·</span>
                    <ApplicationStatusText status={selectedApp.status} />
                  </div>
                  <h2 className="mt-1.5 font-display text-xl font-bold text-[#263238] dark:text-[#F3F7F7]">
                    {selectedApp.serviceName}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                    Applicant: {selectedApp.citizenName} ({selectedApp.maskedCivicId}) · Last
                    evaluated {selectedApp.aiReport.evaluatedAt}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleReRun}
                  className="btn-teal inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{justRan ? 'Validation Refreshed' : 'Re-run AI Check'}</span>
                </button>
              </div>

              {/* Completeness Bar & Summary */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-4 p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#202729]">
                  <span className="text-xs font-medium text-[#5C6B73] dark:text-[#A3B1B6]">
                    Application Completeness Score
                  </span>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="font-display text-4xl font-extrabold tabular-nums text-[#263238] dark:text-[#F3F7F7]">
                      {selectedApp.aiReport.completenessScore}%
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full rounded-full bg-[#E6EBED] dark:bg-[#384447] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#20B8A9] to-[#38C9B8]"
                      style={{ width: `${selectedApp.aiReport.completenessScore}%` }}
                    />
                  </div>
                </div>

                <div className="md:col-span-8 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#158479] dark:text-[#58D6C7]">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>AI-Generated Review Summary</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#263238] dark:text-[#DCE4E6]">
                    {selectedApp.aiReport.summary}
                  </p>
                  <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                    Recommended workflow step:{' '}
                    <strong className="text-[#263238] dark:text-[#F3F7F7]">
                      {selectedApp.aiReport.recommendedAction}
                    </strong>
                  </p>
                </div>
              </div>

              {/* 4 Verification Dimension Checks */}
              <div className="space-y-3">
                <h3 className="font-display text-sm font-bold text-[#263238] dark:text-[#F3F7F7]">
                  Automated Rule & Integrity Checks
                </h3>
                <div className="divide-y divide-[#E6EBED] dark:divide-[#384447] border border-[#E6EBED] dark:border-[#384447] rounded-2xl overflow-hidden">
                  {selectedApp.aiReport.findings.map((finding) => (
                    <div
                      key={finding.id}
                      className="p-4 bg-white dark:bg-[#202729] flex items-start gap-3.5"
                    >
                      {finding.type === 'pass' && (
                        <CheckCircle2
                          className="w-4 h-4 text-[#16803C] dark:text-[#5CD68D] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      {finding.type === 'warning' && (
                        <AlertTriangle
                          className="w-4 h-4 text-[#B45309] dark:text-[#F5B95B] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      {finding.type === 'error' && (
                        <XCircle
                          className="w-4 h-4 text-[#C83E3E] dark:text-[#F48484] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-[#5C6B73] dark:text-[#A3B1B6]">
                            {finding.category}
                          </span>
                          <span aria-hidden="true" className="text-[#CBD4D8]">·</span>
                          <span className="text-sm font-semibold text-[#263238] dark:text-[#F3F7F7]">
                            {finding.title}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
                          {finding.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Missing Documents Callout */}
              {selectedApp.aiReport.missingDocuments.length > 0 && (
                <div className="p-4 rounded-2xl bg-[#FFFBEB] dark:bg-[#B45309]/15 border border-[#F6DFAC] dark:border-[#6B4411] flex items-start gap-3">
                  <FileWarning className="w-4 h-4 text-[#B45309] dark:text-[#F5B95B] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#263238] dark:text-[#F3F7F7]">
                    <p className="font-semibold">Missing Required Documents Detected</p>
                    <p className="mt-0.5 text-[#5C6B73] dark:text-[#DCE4E6]">
                      {selectedApp.aiReport.missingDocuments.join(', ')}
                    </p>
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                  Assigned Officer: <strong className="text-[#263238] dark:text-[#F3F7F7]">{selectedApp.assignedOfficer}</strong>
                </span>
                <div className="flex items-center gap-3">
                  <Link
                    to={`/tracking/${selectedApp.id}`}
                    className="text-xs font-semibold text-[#158479] dark:text-[#58D6C7] hover:underline"
                  >
                    View Tracking Timeline
                  </Link>
                  <Link
                    to={`/officer?app=${selectedApp.id}`}
                    className="btn-teal inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap"
                  >
                    <span>Open in Officer Review</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  FileText,
  FileWarning,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatCard } from '../components/StatCard';
import { ApplicationStatusText } from '../components/StatusIndicator';
import { useCivic } from '../context/CivicContext';
import { useTheme } from '../context/ThemeContext';
import { PROCESSING_TRENDS_DATA } from '../data/mockData';
import type { ApplicationStatus } from '../types/civic';

const OFFICER_ROSTER = [
  'David Chen',
  'Priya Nair',
  'Elena Rostova',
  'Marcus Vance',
  'Hannah Lindqvist',
  'Arjun Deshmukh',
  'Dr. Clara Morales',
];

const STATUS_FILTERS: (ApplicationStatus | 'All')[] = [
  'All',
  'Officer Review',
  'Awaiting Documents',
  'Under AI Review',
  'Submitted',
  'Approved',
  'Rejected',
];

export function OfficerDashboardPage() {
  const {
    applications,
    departments,
    officer,
    recordOfficerDecision,
    assignOfficer,
  } = useCivic();
  const { resolvedTheme } = useTheme();
  const [searchParams] = useSearchParams();

  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'All'>('All');
  const [selectedAppId, setSelectedAppId] = useState<string>(
    () => searchParams.get('app') ?? applications.find((a) => a.status === 'Officer Review')?.id ?? applications[0]?.id ?? ''
  );
  const [decisionReason, setDecisionReason] = useState('');
  const [decisionError, setDecisionError] = useState<string | null>(null);
  const [decisionFeedback, setDecisionFeedback] = useState<string | null>(null);
  const [reportNotice, setReportNotice] = useState<string | null>(null);

  const filteredQueue = useMemo(() => {
    if (statusFilter === 'All') return applications;
    return applications.filter((a) => a.status === statusFilter);
  }, [applications, statusFilter]);

  const selectedApp =
    applications.find((a) => a.id === selectedAppId) ?? filteredQueue[0] ?? null;

  const kpis = useMemo(() => {
    const total = applications.length;
    const processed = applications.filter(
      (a) => a.status === 'Approved' || a.status === 'Rejected'
    ).length;
    const pending = total - processed;
    const attention = applications.filter(
      (a) =>
        a.status === 'Awaiting Documents' ||
        a.aiReport.missingDocuments.length > 0 ||
        a.aiReport.inconsistencies.length > 0
    ).length;
    return { total, pending, processed, attention };
  }, [applications]);

  const departmentChartData = useMemo(() => {
    return departments.map((dept) => {
      const deptApps = applications.filter((a) => a.departmentId === dept.id);
      return {
        name: dept.shortName,
        active: deptApps.length + Math.round(dept.officers.reduce((sum, o) => sum + o.activeCases, 0)),
        sla: dept.slaDays,
      };
    });
  }, [departments, applications]);

  const handleDecision = (decision: 'Approved' | 'Rejected' | 'Awaiting Documents') => {
    if (!selectedApp) return;
    if (!decisionReason.trim()) {
      setDecisionError('Please enter a recorded reason before finalizing this officer action.');
      return;
    }
    setDecisionError(null);
    recordOfficerDecision({
      applicationId: selectedApp.id,
      decision,
      reason: decisionReason.trim(),
      officerName: officer.name,
    });
    setDecisionFeedback(`Recorded "${decision}" for ${selectedApp.id}. Citizen notified.`);
    setDecisionReason('');
    setTimeout(() => setDecisionFeedback(null), 4000);
  };

  const handleExportReport = () => {
    const headers = ['Application ID', 'Service', 'Department', 'Citizen', 'Status', 'AI Score', 'Assigned Officer', 'Updated'];
    const rows = applications.map((a) => [
      a.id,
      `"${a.serviceName}"`,
      `"${a.departmentName}"`,
      `"${a.citizenName}"`,
      a.status,
      `${a.aiReport.completenessScore}%`,
      `"${a.assignedOfficer}"`,
      a.updatedAt,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `govflow-ai-officer-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setReportNotice('Departmental CSV report generated and downloaded.');
    setTimeout(() => setReportNotice(null), 3500);
  };

  const axisColor = resolvedTheme === 'dark' ? '#A3B1B6' : '#5C6B73';
  const gridColor = resolvedTheme === 'dark' ? '#384447' : '#E6EBED';
  const tooltipBg = resolvedTheme === 'dark' ? '#252E30' : '#FFFFFF';

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
            Government Officer Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#5C6B73] dark:text-[#A3B1B6]">
            {officer.name} · {officer.title} · {officer.department}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {reportNotice && (
            <span className="text-xs font-medium text-[#16803C] dark:text-[#5CD68D]">
              {reportNotice}
            </span>
          )}
          <button
            type="button"
            onClick={handleExportReport}
            className="btn-teal inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Generate CSV Report</span>
          </button>
        </div>
      </div>

      {/* 5 Administrative KPIs */}
      <section aria-label="Officer queue metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Total Received" value={kpis.total} subtitle="Active ledger cases" icon={FileText} accent="teal" />
        <StatCard label="Pending Review" value={kpis.pending} subtitle="Awaiting adjudication" icon={Clock} accent="warning" />
        <StatCard label="Processed" value={kpis.processed} subtitle="Approved or closed" icon={CheckCircle2} accent="success" />
        <StatCard label="Avg Processing" value="1.9d" subtitle="Down from 4.8d (Demo)" icon={UserCheck} accent="teal" />
        <StatCard label="Attention Needed" value={kpis.attention} subtitle="Missing docs / flags" icon={AlertTriangle} accent="error" />
      </section>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 civic-card p-6">
          <div className="flex items-baseline justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7]">
                Application Processing Trends
              </h2>
              <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                Monthly applications received vs. processed (Demo telemetry)
              </p>
            </div>
          </div>
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PROCESSING_TRENDS_DATA} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="civicTealFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20B8A9" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#20B8A9" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="month" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: gridColor,
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="received"
                  name="Received"
                  stroke="#78858B"
                  strokeWidth={2}
                  fill="transparent"
                />
                <Area
                  type="monotone"
                  dataKey="processed"
                  name="Processed"
                  stroke="#20B8A9"
                  strokeWidth={2.5}
                  fill="url(#civicTealFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 civic-card p-6">
          <div className="mb-4">
            <h2 className="font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7]">
              Department-Wise Caseload
            </h2>
            <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
              Active cases distributed across connected departments
            </p>
          </div>
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentChartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: gridColor,
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="active" name="Active Cases" fill="#20B8A9" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Review Queue + Adjudication Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Queue Table */}
        <section className="lg:col-span-7 civic-card p-6 space-y-4">
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7]">
              Application Review Queue
            </h2>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter applications by status">
              {STATUS_FILTERS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  aria-pressed={statusFilter === st}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                    statusFilter === st
                      ? 'btn-teal'
                      : 'bg-[#F5F7F8] dark:bg-[#202729] text-[#5C6B73] dark:text-[#A3B1B6] hover:text-[#263238] dark:hover:text-[#F3F7F7]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#E6EBED] dark:divide-[#384447]">
            {filteredQueue.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#5C6B73] dark:text-[#A3B1B6]">
                No applications currently match &ldquo;{statusFilter}&rdquo;.
              </p>
            ) : (
              filteredQueue.map((app) => {
                const isSelected = app.id === selectedApp?.id;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => {
                      setSelectedAppId(app.id);
                      setDecisionError(null);
                    }}
                    className={`w-full text-left py-4 px-3 -mx-3 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                      isSelected
                        ? 'bg-[#E6F7F5]/75 dark:bg-[#20B8A9]/15'
                        : 'hover:bg-[#F5F7F8]/70 dark:hover:bg-[#202729]/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                          {app.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-[#5C6B73] dark:text-[#A3B1B6]">
                          AI {app.aiReport.completenessScore}%
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm font-semibold text-[#263238] dark:text-[#F3F7F7] truncate">
                        {app.serviceName}
                      </p>
                      <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                        {app.citizenName} ({app.maskedCivicId}) · Assigned: {app.assignedOfficer}
                      </p>
                    </div>
                    <div className="shrink-0">
                      <ApplicationStatusText status={app.status} />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Active Officer Adjudication Panel */}
        {selectedApp && (
          <section className="lg:col-span-5 civic-card p-6 space-y-5">
            <div className="pb-4 border-b border-[#E6EBED] dark:border-[#384447]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                  {selectedApp.id}
                </span>
                <ApplicationStatusText status={selectedApp.status} />
              </div>
              <h3 className="mt-1 font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7]">
                {selectedApp.serviceName}
              </h3>
              <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                {selectedApp.citizenName} · {selectedApp.departmentName}
              </p>
            </div>

            {/* Officer Assignment */}
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="assign-officer-select"
                className="text-xs font-semibold text-[#263238] dark:text-[#DCE4E6]"
              >
                Assigned Officer
              </label>
              <select
                id="assign-officer-select"
                value={selectedApp.assignedOfficer}
                onChange={(e) => assignOfficer(selectedApp.id, e.target.value)}
                className="px-3 py-1.5 rounded-xl text-xs font-medium bg-[#F5F7F8] dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447]"
              >
                {OFFICER_ROSTER.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {/* AI Verification Summary */}
            <div className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#202729] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  AI Verification Summary
                </span>
                <span className="font-mono font-bold tabular-nums text-[#263238] dark:text-[#F3F7F7]">
                  {selectedApp.aiReport.completenessScore}%
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
                {selectedApp.aiReport.summary}
              </p>
            </div>

            {/* Submitted Documents */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#263238] dark:text-[#DCE4E6]">
                Submitted Documents ({selectedApp.documents.length})
              </p>
              <div className="space-y-1.5">
                {selectedApp.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-[#E6EBED] dark:border-[#384447] last:border-b-0"
                  >
                    <span className="flex items-center gap-2 text-[#263238] dark:text-[#F3F7F7] truncate">
                      <FileCheck2 className="w-3.5 h-3.5 text-[#20B8A9] shrink-0" />
                      <span className="truncate">{doc.name}</span>
                    </span>
                    <span className="text-[11px] text-[#5C6B73] dark:text-[#A3B1B6] shrink-0">
                      {doc.source}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Decision Form */}
            <div className="space-y-3 pt-2 border-t border-[#E6EBED] dark:border-[#384447]">
              <label
                htmlFor="officer-decision-reason"
                className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6]"
              >
                Recorded Decision Reason (Required for Audit Log)
              </label>
              <textarea
                id="officer-decision-reason"
                rows={3}
                value={decisionReason}
                onChange={(e) => setDecisionReason(e.target.value)}
                placeholder="State verification basis for approval, rejection, or document request…"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
              />

              {decisionError && (
                <p role="alert" className="text-xs font-medium text-[#C83E3E] dark:text-[#F48484]">
                  {decisionError}
                </p>
              )}

              {decisionFeedback && (
                <p className="text-xs font-medium text-[#16803C] dark:text-[#5CD68D]">
                  {decisionFeedback}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleDecision('Approved')}
                  className="btn-teal py-2.5 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Approve</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision('Awaiting Documents')}
                  className="btn-soft-teal py-2.5 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <FileWarning className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Request Docs</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision('Rejected')}
                  className="py-2.5 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap bg-[#FEF2F2] dark:bg-[#C83E3E]/20 text-[#C83E3E] dark:text-[#F48484] hover:bg-[#FDE2E2]"
                >
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reject</span>
                </button>
              </div>
            </div>

            {/* Application History */}
            {selectedApp.officerNotes.length > 0 && (
              <div className="pt-3 border-t border-[#E6EBED] dark:border-[#384447] space-y-2">
                <p className="text-xs font-semibold text-[#5C6B73] dark:text-[#A3B1B6]">
                  Recorded Officer History
                </p>
                {selectedApp.officerNotes.map((note) => (
                  <div key={note.id} className="text-xs space-y-0.5">
                    <p className="font-semibold text-[#263238] dark:text-[#F3F7F7]">
                      {note.action} · {note.author}{' '}
                      <span className="font-mono font-normal text-[#78858B]">
                        ({note.timestamp})
                      </span>
                    </p>
                    <p className="text-[#5C6B73] dark:text-[#A3B1B6]">{note.reason}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

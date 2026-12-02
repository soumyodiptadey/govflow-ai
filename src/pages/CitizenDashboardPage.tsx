import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bell,
  Bot,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileBadge,
  FileText,
  Landmark,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { ApplyServiceModal } from '../components/ApplyServiceModal';
import { StatCard } from '../components/StatCard';
import { ApplicationStatusText, IdentityStatusText } from '../components/StatusIndicator';
import { TimelineTracker } from '../components/TimelineTracker';
import { useCivic } from '../context/CivicContext';
import type { GovernmentService } from '../types/civic';
import { maskIdentifier } from '../utils/verificationEngine';

export function CitizenDashboardPage() {
  const { citizen, applications, services, notifications, updateProfileAvatar } = useCivic();
  const [selectedService, setSelectedService] = useState<GovernmentService | null>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarMsg, setAvatarMsg] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const handleAvatarSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarBusy(true);
    setAvatarMsg(null);
    try {
      await updateProfileAvatar(file);
      setAvatarMsg('Profile picture updated.');
      setTimeout(() => setAvatarMsg(null), 3000);
    } catch (err) {
      setAvatarMsg(err instanceof Error ? err.message : 'Unable to update photo.');
    } finally {
      setAvatarBusy(false);
      e.target.value = '';
    }
  };

  const citizenApps = useMemo(
    () => applications.filter((a) => a.citizenId === citizen.id),
    [applications, citizen.id]
  );

  const stats = useMemo(() => {
    const total = citizenApps.length;
    const approved = citizenApps.filter((a) => a.status === 'Approved').length;
    const rejected = citizenApps.filter((a) => a.status === 'Rejected').length;
    const pending = total - approved - rejected;
    return { total, pending, approved, rejected };
  }, [citizenApps]);

  const activeTrackingApp =
    citizenApps.find((a) => a.status === 'Officer Review' || a.status === 'Awaiting Documents') ??
    citizenApps[0];

  const recommendedServices = useMemo(
    () => services.filter((s) => ['srv-income', 'srv-healthcare', 'srv-scholarship'].includes(s.id)),
    [services]
  );

  const quickActions = [
    {
      title: 'Apply for a Certificate',
      subtitle: 'Income, residence, birth & civil',
      icon: FileBadge,
      to: '/services?category=Income%20Certificates',
    },
    {
      title: 'Apply for a Licence',
      subtitle: 'Driving, trade & commercial',
      icon: Award,
      to: '/services?category=Driving%20Licences',
    },
    {
      title: 'Apply for a Government Scheme',
      subtitle: 'Healthcare, pension & grants',
      icon: ShieldCheck,
      to: '/services?category=Healthcare%20Benefits',
    },
    {
      title: 'Verify My Identity',
      subtitle: 'Manage vault & data consent',
      icon: CheckCircle2,
      to: '/identity',
    },
    {
      title: 'Check Application Status',
      subtitle: 'Live 6-stage tracking timeline',
      icon: ClipboardCheck,
      to: '/tracking',
    },
    {
      title: 'Access Public Records',
      subtitle: 'Land registry & vital extracts',
      icon: Landmark,
      to: '/services?category=Land%20%26%20Property%20Records',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome & Profile Summary Banner */}
      <section className="civic-card p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <img
              src={citizen.avatarUrl}
              alt={citizen.fullName}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover bg-[#E6EBED] dark:bg-[#384447]"
            />
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => void handleAvatarSelect(e)}
              className="hidden"
            />
            <button
              type="button"
              disabled={avatarBusy}
              onClick={() => avatarInputRef.current?.click()}
              aria-label="Change profile picture"
              title="Change profile picture"
              className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full btn-teal flex items-center justify-center shadow-sm disabled:opacity-60"
            >
              <Camera className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
              Welcome back, {citizen.fullName.split(' ')[0]}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
              <span className="font-mono">Civic ID {maskIdentifier(citizen.civicIdFull, false)}</span>
              <span aria-hidden="true">·</span>
              <IdentityStatusText state={citizen.verificationState} />
              <span aria-hidden="true">·</span>
              <span>
                {citizen.consents.filter((c) => c.granted).length} departmental consents active
              </span>
            </div>
            {avatarMsg && (
              <p className="mt-1 text-xs font-medium text-[#158479] dark:text-[#58D6C7]">
                {avatarMsg}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/assistant"
            className="btn-soft-teal inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap"
          >
            <Bot className="w-4 h-4" aria-hidden="true" />
            <span>Ask AI Assistant</span>
          </Link>
          <Link
            to="/services"
            className="btn-teal inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap"
          >
            <span>New Application</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 4 Application KPI Stat Cards */}
      <section aria-label="Application overview statistics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Applications"
          value={stats.total}
          subtitle="All submitted filings"
          icon={FileText}
          accent="teal"
        />
        <StatCard
          label="Pending Applications"
          value={stats.pending}
          subtitle="In AI or officer review"
          icon={Clock}
          accent="warning"
        />
        <StatCard
          label="Approved Applications"
          value={stats.approved}
          subtitle="Issued to encrypted vault"
          icon={CheckCircle2}
          accent="success"
        />
        <StatCard
          label="Rejected Applications"
          value={stats.rejected}
          subtitle="Includes officer guidance"
          icon={XCircle}
          accent="error"
        />
      </section>

      {/* 6 Quick-Access Cards */}
      <section aria-labelledby="quick-access-heading">
        <h2
          id="quick-access-heading"
          className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7] mb-4"
        >
          Quick Access
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map(({ title, subtitle, icon: Icon, to }) => (
            <Link
              key={title}
              to={to}
              className="civic-card p-5 flex items-center justify-between gap-4 hover:border-[#20B8A9]/50 dark:hover:border-[#38C9B8]/50 group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#E6F7F5] dark:bg-[#20B8A9]/15 text-[#158479] dark:text-[#58D6C7] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#263238] dark:text-[#F3F7F7] truncate">
                    {title}
                  </p>
                  <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6] truncate">{subtitle}</p>
                </div>
              </div>
              <ArrowRight
                className="w-4 h-4 text-[#78858B] group-hover:text-[#20B8A9] group-hover:translate-x-0.5 shrink-0"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </section>

      {/* Main Split: Recent Activity + Active Tracking Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Application Activity */}
        <section className="lg:col-span-7 civic-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-5">
              <h2 className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7]">
                Recent Application Activity
              </h2>
              <Link
                to="/tracking"
                className="text-xs font-semibold text-[#158479] dark:text-[#58D6C7] hover:underline whitespace-nowrap"
              >
                View all →
              </Link>
            </div>

            {citizenApps.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-[#5C6B73] dark:text-[#A3B1B6]">
                  No applications submitted yet.
                </p>
                <Link
                  to="/services"
                  className="mt-3 inline-flex btn-teal px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  Browse Government Services
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#E6EBED] dark:divide-[#384447]">
                {citizenApps.slice(0, 5).map((app) => (
                  <Link
                    key={app.id}
                    to={`/tracking/${app.id}`}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#F5F7F8]/60 dark:hover:bg-[#202729]/50 -mx-3 px-3 rounded-xl"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#263238] dark:text-[#F3F7F7] truncate">
                        {app.serviceName}
                      </p>
                      <p className="mt-0.5 text-xs text-[#5C6B73] dark:text-[#A3B1B6] flex flex-wrap items-center gap-x-2">
                        <span className="font-mono tabular-nums">{app.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{app.departmentName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">AI score {app.aiReport.completenessScore}%</span>
                      </p>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <ApplicationStatusText status={app.status} />
                      <ArrowRight className="w-4 h-4 text-[#78858B]" aria-hidden="true" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Active Application Tracking Preview */}
        <section className="lg:col-span-5 civic-card p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7]">
              Live Tracking Timeline
            </h2>
            {activeTrackingApp && (
              <Link
                to={`/tracking/${activeTrackingApp.id}`}
                className="text-xs font-mono font-semibold text-[#158479] dark:text-[#58D6C7] hover:underline"
              >
                {activeTrackingApp.id}
              </Link>
            )}
          </div>
          {activeTrackingApp ? (
            <>
              <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6] mb-5">
                {activeTrackingApp.serviceName} · Est. {activeTrackingApp.estimatedCompletion}
              </p>
              <TimelineTracker stages={activeTrackingApp.timeline} compact />
            </>
          ) : (
            <p className="text-sm text-[#5C6B73] dark:text-[#A3B1B6]">
              Submit a service request to track live departmental stages.
            </p>
          )}
        </section>
      </div>

      {/* Bottom Split: Recommended Services + Alerts & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 civic-card p-6">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7]">
                Recommended Services
              </h2>
              <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                Matched to your verified profile eligibility
              </p>
            </div>
            <Link
              to="/services"
              className="text-xs font-semibold text-[#158479] dark:text-[#58D6C7] hover:underline whitespace-nowrap"
            >
              Full catalogue →
            </Link>
          </div>
          <div className="divide-y divide-[#E6EBED] dark:divide-[#384447]">
            {recommendedServices.map((srv) => (
              <div
                key={srv.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#263238] dark:text-[#F3F7F7]">
                    {srv.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                    {srv.departmentName} · {srv.estimatedProcessingLabel} · {srv.feeLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedService(srv)}
                  className="btn-soft-teal px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  Apply Now
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 civic-card p-6">
          <div className="flex items-center justify-between gap-3 mb-5">
            <h2 className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7] flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#20B8A9]" aria-hidden="true" />
              <span>Notifications & Alerts</span>
            </h2>
            <Link
              to="/notifications"
              className="text-xs font-semibold text-[#158479] dark:text-[#58D6C7] hover:underline whitespace-nowrap"
            >
              Manage →
            </Link>
          </div>
          <div className="divide-y divide-[#E6EBED] dark:divide-[#384447]">
            {notifications.slice(0, 3).map((item) => (
              <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-[#263238] dark:text-[#F3F7F7]">
                    {item.title}
                  </p>
                  <span className="text-[11px] font-mono text-[#78858B] shrink-0">
                    {item.timestamp}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
                  {item.message}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <ApplyServiceModal service={selectedService} onClose={() => setSelectedService(null)} />
    </div>
  );
}

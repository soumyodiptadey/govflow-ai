import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCheck,
  CheckCircle2,
  FileWarning,
  Mail,
  MessageSquare,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import type { NotificationItem } from '../types/civic';

type FilterType = 'all' | NotificationItem['type'];

const FILTERS: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'officer_request', label: 'Officer Requests' },
  { id: 'update', label: 'Updates' },
  { id: 'approval', label: 'Approvals' },
  { id: 'document_reminder', label: 'Document Reminders' },
  { id: 'rejection', label: 'Rejections' },
];

export function NotificationsPage() {
  const {
    notifications,
    notificationPrefs,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    updateNotificationPrefs,
  } = useCivic();

  const [filter, setFilter] = useState<FilterType>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return notifications;
    return notifications.filter((n) => n.type === filter);
  }, [notifications, filter]);

  const iconForType = (type: NotificationItem['type']) => {
    switch (type) {
      case 'approval':
        return <CheckCircle2 className="w-4 h-4 text-[#16803C] dark:text-[#5CD68D]" />;
      case 'rejection':
        return <XCircle className="w-4 h-4 text-[#C83E3E] dark:text-[#F48484]" />;
      case 'officer_request':
      case 'document_reminder':
        return <FileWarning className="w-4 h-4 text-[#B45309] dark:text-[#F5B95B]" />;
      case 'update':
      default:
        return <Bell className="w-4 h-4 text-[#20B8A9]" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
            Notifications & Communication
          </h1>
          <p className="mt-1 text-sm text-[#5C6B73] dark:text-[#A3B1B6]">
            Application updates, document reminders, officer requests, and delivery preferences.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="btn-soft-teal inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap self-start sm:self-auto"
          >
            <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mark all as read ({unreadCount})</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Notification Feed */}
        <section className="lg:col-span-8 civic-card p-6 space-y-5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
                  filter === f.id
                    ? 'btn-teal'
                    : 'bg-[#F5F7F8] dark:bg-[#202729] text-[#5C6B73] dark:text-[#A3B1B6]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#5C6B73] dark:text-[#A3B1B6]">
              No notifications in this category.
            </p>
          ) : (
            <div className="divide-y divide-[#E6EBED] dark:divide-[#384447]">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className={`py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4 ${
                    !item.read ? 'opacity-100' : 'opacity-80'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#202729] flex items-center justify-center shrink-0 mt-0.5">
                      {iconForType(item.type)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <h2 className="text-sm font-semibold text-[#263238] dark:text-[#F3F7F7]">
                          {item.title}
                        </h2>
                        {!item.read && (
                          <span className="text-[11px] font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                            · New
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
                        {item.message}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs">
                        <span className="font-mono text-[11px] text-[#78858B]">
                          {item.timestamp}
                        </span>
                        {item.actionRoute && item.actionLabel && (
                          <Link
                            to={item.actionRoute}
                            className="inline-flex items-center gap-1 font-semibold text-[#0F6D63] dark:text-[#58D6C7] hover:underline"
                          >
                            <span>{item.actionLabel}</span>
                            <ArrowRight className="w-3 h-3" aria-hidden="true" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => markNotificationRead(item.id)}
                          className="text-[#5C6B73] dark:text-[#A3B1B6] hover:text-[#263238] dark:hover:text-[#F3F7F7]"
                        >
                          {item.read ? 'Mark unread' : 'Mark read'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Email & SMS Preferences */}
        <aside className="lg:col-span-4 civic-card p-6 space-y-5">
          <div>
            <h2 className="font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7]">
              Notification Preferences
            </h2>
            <p className="mt-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
              Choose how GovFlow Ai delivers status updates and officer requests.
            </p>
          </div>

          <div className="divide-y divide-[#E6EBED] dark:divide-[#384447]">
            {[
              {
                key: 'emailUpdates' as const,
                title: 'Email Updates',
                desc: 'Application stage transitions & official decisions',
                icon: Mail,
              },
              {
                key: 'smsUrgentAlerts' as const,
                title: 'SMS Urgent Alerts',
                desc: 'Immediate text alerts when officers request documents',
                icon: MessageSquare,
              },
              {
                key: 'documentReminders' as const,
                title: 'Document Reminders',
                desc: 'Renewal notices before vault credentials expire',
                icon: FileWarning,
              },
              {
                key: 'securityAuditAlerts' as const,
                title: 'Security & Consent Alerts',
                desc: 'Alerts whenever a department accesses consented data',
                icon: ShieldAlert,
              },
            ].map(({ key, title, desc, icon: Icon }) => {
              const checked = notificationPrefs[key];
              return (
                <div
                  key={key}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 text-[#20B8A9] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#263238] dark:text-[#F3F7F7]">
                        {title}
                      </p>
                      <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">{desc}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={`Toggle ${title}`}
                    onClick={() => updateNotificationPrefs({ [key]: !checked })}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                      checked ? 'bg-[#20B8A9]' : 'bg-[#CBD4D8] dark:bg-[#465458]'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        checked ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}

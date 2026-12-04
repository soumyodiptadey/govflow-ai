import React, { useRef, useState } from 'react';
import {
  Camera,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck2,
  Globe,
  KeyRound,
  Lock,
  MonitorSmartphone,
  Shield,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { IdentityStatusText } from '../components/StatusIndicator';
import { useCivic } from '../context/CivicContext';
import { INDIAN_GOV_PORTALS, type IndianGovPortal } from '../data/indianGovPortals';
import type { IdentityVerificationState } from '../types/civic';
import { maskIdentifier } from '../utils/verificationEngine';

const VERIFICATION_STATES: IdentityVerificationState[] = [
  'Verified',
  'Verification Pending',
  'Action Required',
  'Not Verified',
];

const PORTAL_CATEGORIES: (IndianGovPortal['category'] | 'All')[] = [
  'All',
  'Identity & KYC',
  'Civil & Residence',
  'Tax & Business',
  'Transport',
  'Health & Welfare',
  'Education',
  'Land & Urban',
];

export function IdentityVerificationPage() {
  const {
    citizen,
    authUser,
    loginHistory,
    auditLogs,
    toggleConsent,
    addVaultDocument,
    updateVerificationState,
    toggleMfa,
    revokeSession,
    logAuditEvent,
    updateProfileAvatar,
    resetProfileAvatar,
  } = useCivic();

  const [revealId, setRevealId] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [docName, setDocName] = useState('');
  const [docIssuer, setDocIssuer] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [portalCategory, setPortalCategory] = useState<IndianGovPortal['category'] | 'All'>('All');
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarStatus, setAvatarStatus] = useState<string | null>(null);
  const avatarFileRef = useRef<HTMLInputElement | null>(null);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarBusy(true);
    setAvatarStatus(null);
    try {
      await updateProfileAvatar(file);
      setAvatarStatus('Profile picture saved to your account.');
      setTimeout(() => setAvatarStatus(null), 3500);
    } catch (err) {
      setAvatarStatus(err instanceof Error ? err.message : 'Unable to upload profile picture.');
    } finally {
      setAvatarBusy(false);
      e.target.value = '';
    }
  };

  const filteredPortals =
    portalCategory === 'All'
      ? INDIAN_GOV_PORTALS
      : INDIAN_GOV_PORTALS.filter((p) => p.category === portalCategory);

  const handleToggleReveal = () => {
    const next = !revealId;
    setRevealId(next);
    if (next) {
      logAuditEvent('Viewed Unmasked Civic Identifier', 'Unified Identity Vault');
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim() || !docIssuer.trim()) {
      setUploadError('Please enter both document title and issuing authority.');
      return;
    }
    setUploadError(null);
    addVaultDocument(docName.trim(), docIssuer.trim());
    setDocName('');
    setDocIssuer('');
    setUploadOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
            Unified Identity Verification
          </h1>
          <p className="mt-1 text-sm text-[#5C6B73] dark:text-[#A3B1B6]">
            Verify once, store encrypted credentials, and control exactly which departments may access your profile.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setUploadOpen((prev) => !prev)}
          className="btn-teal inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap self-start sm:self-auto"
        >
          <Upload className="w-4 h-4" aria-hidden="true" />
          <span>Upload Identity Document</span>
        </button>
      </div>

      {/* Upload Form Drawer */}
      {uploadOpen && (
        <form onSubmit={handleUploadSubmit} className="civic-card p-6 space-y-4" noValidate>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7]">
              Add Document to Encrypted Vault
            </h2>
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              className="text-xs font-medium text-[#5C6B73] dark:text-[#A3B1B6]"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="vault-doc-name"
                className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
              >
                Document Title
              </label>
              <input
                id="vault-doc-name"
                type="text"
                placeholder="e.g., Commercial Zoning Clearance"
                value={docName}
                onChange={(e) => setDocName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447]"
              />
            </div>
            <div>
              <label
                htmlFor="vault-doc-issuer"
                className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
              >
                Issuing Authority
              </label>
              <input
                id="vault-doc-issuer"
                type="text"
                placeholder="e.g., Municipal Urban Planning Board"
                value={docIssuer}
                onChange={(e) => setDocIssuer(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447]"
              />
            </div>
          </div>
          {uploadError && (
            <p role="alert" className="text-xs font-medium text-[#C83E3E] dark:text-[#F48484]">
              {uploadError}
            </p>
          )}
          <div className="flex justify-end">
            <button type="submit" className="btn-teal px-5 py-2.5 rounded-xl text-xs font-semibold">
              Encrypt & Store in Vault
            </button>
          </div>
        </form>
      )}

      {/* Top Grid: Citizen Identity Summary + Interactive Verification State Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 civic-card p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E6EBED] dark:border-[#384447]">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <img
                  src={citizen.avatarUrl}
                  alt={citizen.fullName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover bg-[#E6EBED] dark:bg-[#384447]"
                />
                <input
                  ref={avatarFileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => void handleAvatarUpload(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={avatarBusy}
                  onClick={() => avatarFileRef.current?.click()}
                  aria-label="Change profile picture"
                  title="Change profile picture"
                  className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full btn-teal flex items-center justify-center shadow-sm disabled:opacity-60"
                >
                  <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7]">
                  {citizen.fullName}
                </h2>
                <div className="mt-1 flex items-center gap-2.5">
                  <IdentityStatusText state={citizen.verificationState} />
                  <span className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                    · Verified {citizen.lastVerifiedAt}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    disabled={avatarBusy}
                    onClick={() => avatarFileRef.current?.click()}
                    className="font-semibold text-[#0F6D63] dark:text-[#58D6C7] hover:underline"
                  >
                    {avatarBusy ? 'Saving photo…' : 'Change Photo'}
                  </button>
                  <button
                    type="button"
                    disabled={avatarBusy}
                    onClick={() => void resetProfileAvatar()}
                    className="text-[#5C6B73] dark:text-[#A3B1B6] hover:underline"
                  >
                    Reset Default
                  </button>
                </div>
                {avatarStatus && (
                  <p className="mt-1 text-xs font-medium text-[#0F6D63] dark:text-[#58D6C7]">
                    {avatarStatus}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleReveal}
              className="btn-soft-teal inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap self-start sm:self-auto"
            >
              {revealId ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{revealId ? 'Mask ID' : 'Reveal ID'}</span>
            </button>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
            <div>
              <dt className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">National Civic Identifier</dt>
              <dd className="mt-0.5 font-mono font-semibold text-[#263238] dark:text-[#F3F7F7]">
                {maskIdentifier(citizen.civicIdFull, revealId)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">Phone (Masked)</dt>
              <dd className="mt-0.5 font-mono text-[#263238] dark:text-[#F3F7F7]">
                {citizen.phoneMasked}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">Verified Residential Address</dt>
              <dd className="mt-0.5 font-medium text-[#263238] dark:text-[#F3F7F7]">
                {citizen.address}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">Personal Information Check</dt>
              <dd className="mt-0.5 font-medium text-[#16803C] dark:text-[#5CD68D]">
                DOB & Civil Registry Matched
              </dd>
            </div>
          </dl>

          {/* Interactive Verification State Selector for Demonstration */}
          <div className="pt-4 border-t border-[#E6EBED] dark:border-[#384447]">
            <p className="text-xs font-semibold text-[#5C6B73] dark:text-[#A3B1B6] mb-2.5">
              Preview Verification State (Demo Control)
            </p>
            <div className="flex flex-wrap gap-2">
              {VERIFICATION_STATES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => updateVerificationState(st)}
                  aria-pressed={citizen.verificationState === st}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap ${
                    citizen.verificationState === st
                      ? 'btn-teal'
                      : 'bg-[#F5F7F8] dark:bg-[#202729] text-[#5C6B73] dark:text-[#A3B1B6] border border-[#E6EBED] dark:border-[#384447]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Security, MFA & Active Sessions */}
        <section className="lg:col-span-5 civic-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7] flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#20B8A9]" aria-hidden="true" />
              <span>Security & Sessions</span>
            </h2>
          </div>

          <div className="flex items-center justify-between gap-4 py-3 border-y border-[#E6EBED] dark:border-[#384447]">
            <div>
              <p className="text-sm font-semibold text-[#263238] dark:text-[#F3F7F7]">
                Multi-Factor Authentication
              </p>
              <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                Passkey & authenticator code required on login
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={citizen.mfaEnabled}
              aria-label="Toggle multi-factor authentication"
              onClick={toggleMfa}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                citizen.mfaEnabled ? 'bg-[#20B8A9]' : 'bg-[#CBD4D8] dark:bg-[#465458]'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  citizen.mfaEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#5C6B73] dark:text-[#A3B1B6]">
              Active Authenticated Sessions
            </p>
            {citizen.activeSessions.map((sess) => (
              <div
                key={sess.id}
                className="flex items-center justify-between gap-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <MonitorSmartphone className="w-4 h-4 text-[#20B8A9] shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-semibold text-[#263238] dark:text-[#F3F7F7] truncate">
                      {sess.device}
                    </p>
                    <p className="text-[#5C6B73] dark:text-[#A3B1B6]">
                      {sess.location} · {sess.lastActive}
                    </p>
                  </div>
                </div>
                {!sess.current && (
                  <button
                    type="button"
                    onClick={() => revokeSession(sess.id)}
                    className="text-xs font-semibold text-[#C83E3E] dark:text-[#F48484] hover:underline whitespace-nowrap"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Verified Document Vault */}
      <section className="civic-card p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7]">
              Verified Document Vault
            </h2>
            <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
              AES-256 encrypted credentials eligible for consent-gated reuse across services.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F6D63] dark:text-[#58D6C7]">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Encrypted Storage
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E6EBED] dark:border-[#384447] text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                <th className="py-3 pr-4 font-semibold">Document</th>
                <th className="py-3 px-4 font-semibold">Issuing Authority</th>
                <th className="py-3 px-4 font-semibold">Masked Reference</th>
                <th className="py-3 px-4 font-semibold">Valid Until</th>
                <th className="py-3 pl-4 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EBED] dark:divide-[#384447]">
              {citizen.vaultDocuments.map((doc) => (
                <tr key={doc.id} className="hover:bg-[#F5F7F8]/60 dark:hover:bg-[#202729]/50">
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-2.5">
                      <FileCheck2 className="w-4 h-4 text-[#20B8A9] shrink-0" aria-hidden="true" />
                      <div>
                        <p className="font-semibold text-[#263238] dark:text-[#F3F7F7]">{doc.name}</p>
                        <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">{doc.fileSize}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                    {doc.issuer}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#263238] dark:text-[#DCE4E6]">
                    {doc.maskedNumber}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-[#5C6B73] dark:text-[#A3B1B6]">
                    {doc.expiresAt}
                  </td>
                  <td className="py-3.5 pl-4 text-right text-xs font-semibold">
                    <span
                      className={
                        doc.status === 'Verified'
                          ? 'text-[#16803C] dark:text-[#5CD68D]'
                          : 'text-[#B45309] dark:text-[#F5B95B]'
                      }
                    >
                      {doc.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Connected Indian Government Portals & Document Sources */}
      <section className="civic-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7] flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#20B8A9]" aria-hidden="true" />
              <span>Connected Indian Government Portals</span>
            </h2>
            <p className="mt-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
              Direct official `.gov.in` document sources mapped to your service requirements.
            </p>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {PORTAL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPortalCategory(cat)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                  portalCategory === cat
                    ? 'btn-teal'
                    : 'bg-[#F5F7F8] dark:bg-[#202729] text-[#5C6B73] dark:text-[#A3B1B6]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredPortals.map((portal) => (
            <div
              key={portal.id}
              className="p-4 rounded-2xl border border-[#E6EBED] dark:border-[#384447] bg-[#F5F7F8]/60 dark:bg-[#202729]/60 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                    {portal.category}
                  </span>
                  <span className="text-[11px] font-mono text-[#78858B] truncate">
                    {new URL(portal.url).hostname}
                  </span>
                </div>
                <h3 className="font-display text-sm font-bold text-[#263238] dark:text-[#F3F7F7]">
                  {portal.name}
                </h3>
                <p className="text-xs leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
                  {portal.description}
                </p>
                <p className="text-[11px] text-[#5C6B73] dark:text-[#8E9CA2]">
                  <strong className="text-[#263238] dark:text-[#DCE4E6]">Documents:</strong>{' '}
                  {portal.documentsCovered.join(', ')}
                </p>
              </div>
              <a
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-soft-teal inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold"
              >
                <span>Open Official Portal</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Database Login History (Supabase Postgres) */}
      <section className="civic-card p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7] flex items-center gap-2">
              <Database className="w-4 h-4 text-[#20B8A9]" aria-hidden="true" />
              <span>Database Login & Account Records</span>
            </h2>
            <p className="mt-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
              {authUser
                ? `Signed in via ${authUser.provider} (${authUser.email || authUser.phone || authUser.id}) — stored in Supabase Postgres.`
                : 'Sign in with Google, Email, or Phone Number to sync your profile and login history in Postgres.'}
            </p>
          </div>
        </div>

        {loginHistory.length > 0 ? (
          <div className="divide-y divide-[#E6EBED] dark:divide-[#384447]">
            {loginHistory.slice(0, 5).map((entry) => (
              <div key={entry.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-semibold text-[#263238] dark:text-[#F3F7F7] uppercase">
                    {entry.login_method}
                  </span>{' '}
                  <span className="text-[#5C6B73] dark:text-[#A3B1B6]">
                    · {entry.identifier} · {entry.role}
                  </span>
                </div>
                <span className="font-mono text-[#78858B]">
                  {new Date(entry.created_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
            No database sign-in events recorded for the current session yet.
          </p>
        )}
      </section>

      {/* Consent-Based Departmental Data Sharing + Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 civic-card p-6">
          <div className="mb-5">
            <h2 className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#20B8A9]" aria-hidden="true" />
              <span>Consent-Based Interdepartmental Sharing</span>
            </h2>
            <p className="mt-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
              Identity verification never automatically shares your data. Grant or revoke access per department at any time.
            </p>
          </div>

          <div className="divide-y divide-[#E6EBED] dark:divide-[#384447]">
            {citizen.consents.map((item) => (
              <div
                key={item.departmentId}
                className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#263238] dark:text-[#F3F7F7]">
                    {item.departmentName}
                  </p>
                  <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                    {item.scope} · <span className="font-mono">{item.updatedAt}</span>
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={item.granted}
                  aria-label={`Toggle data sharing consent for ${item.departmentName}`}
                  onClick={() => toggleConsent(item.departmentId)}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                    item.granted ? 'bg-[#20B8A9]' : 'bg-[#CBD4D8] dark:bg-[#465458]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      item.granted ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 civic-card p-6">
          <div className="mb-5">
            <h2 className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#20B8A9]" aria-hidden="true" />
              <span>Immutable Access Audit Log</span>
            </h2>
            <p className="mt-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
              Every identity read, consent update, and officer review is recorded.
            </p>
          </div>

          <div className="divide-y divide-[#E6EBED] dark:divide-[#384447]">
            {auditLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-semibold text-[#263238] dark:text-[#F3F7F7]">
                    {log.action}
                  </p>
                  <span className="text-[11px] font-mono tabular-nums text-[#78858B] shrink-0">
                    {log.timestamp}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                  {log.actor} · {log.resource} · <span className="font-mono">{log.ipMasked}</span>
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

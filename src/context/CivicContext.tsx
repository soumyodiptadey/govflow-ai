import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  ASSET_PATHS,
  GOVERNMENT_SERVICES,
  INITIAL_APPLICATIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CITIZEN_PROFILE,
  INITIAL_DEPARTMENTS,
  INITIAL_NOTIFICATION_PREFS,
  INITIAL_NOTIFICATIONS,
  OFFICER_PROFILE,
} from '../data/mockData';
import {
  clearUserAvatar,
  fetchUserApplications,
  fetchUserLoginHistory,
  fetchUserVaultDocuments,
  insertUserVaultDocument,
  maskPhoneNumber,
  syncUserProfileOnLogin,
  uploadUserAvatar,
  upsertUserApplication,
  type DbLoginEvent,
} from '../lib/civicDatabase';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { resizeImageToAvatar } from '../utils/avatarHelper';
import type {
  ApplicationFormData,
  ApplicationRecord,
  ApplicationStatus,
  AuditLogEntry,
  CitizenProfile,
  DepartmentConfig,
  GovernmentService,
  IdentityVerificationState,
  NotificationItem,
  NotificationPreferences,
  SubmittedDocument,
  UserRole,
} from '../types/civic';
import { runAIVerification } from '../utils/verificationEngine';

const STORAGE_STATE_KEY = 'govflow-ai-state-v2';

function loadStoredState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_STATE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return (parsed[key] as T) ?? fallback;
  } catch {
    return fallback;
  }
}

interface SubmitApplicationInput {
  serviceId: string;
  formData: ApplicationFormData;
  selectedDocuments: SubmittedDocument[];
}

interface OfficerDecisionInput {
  applicationId: string;
  decision: 'Approved' | 'Rejected' | 'Awaiting Documents';
  reason: string;
  officerName?: string;
}

export interface AuthenticatedAccount {
  id: string;
  email: string | null;
  phone: string | null;
  fullName: string;
  provider: string;
  avatarUrl: string | null;
}

interface CivicContextValue {
  isAuthenticated: boolean;
  authLoading: boolean;
  authUser: AuthenticatedAccount | null;
  loginHistory: DbLoginEvent[];
  supabaseReady: boolean;
  role: UserRole;
  login: (role: UserRole, email?: string) => void;
  logout: () => Promise<void>;
  switchRole: (role: UserRole) => void;
  updateProfileAvatar: (file: File) => Promise<string>;
  resetProfileAvatar: () => Promise<void>;
  citizen: CitizenProfile;
  officer: typeof OFFICER_PROFILE;
  services: GovernmentService[];
  applications: ApplicationRecord[];
  departments: DepartmentConfig[];
  notifications: NotificationItem[];
  notificationPrefs: NotificationPreferences;
  auditLogs: AuditLogEntry[];
  unreadCount: number;
  submitApplication: (input: SubmitApplicationInput) => ApplicationRecord;
  reRunAIVerification: (applicationId: string) => void;
  recordOfficerDecision: (input: OfficerDecisionInput) => void;
  assignOfficer: (applicationId: string, officerName: string) => void;
  uploadMissingDocument: (applicationId: string, docName: string) => void;
  toggleConsent: (departmentId: string) => void;
  addVaultDocument: (name: string, issuer: string) => void;
  updateVerificationState: (nextState: IdentityVerificationState) => void;
  toggleMfa: () => void;
  revokeSession: (sessionId: string) => void;
  logAuditEvent: (action: string, resource: string) => void;
  toggleDepartmentRule: (departmentId: string, ruleId: string) => void;
  addDepartmentRule: (departmentId: string, name: string, condition: string) => void;
  updateDepartmentSla: (departmentId: string, slaDays: number) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateNotificationPrefs: (patch: Partial<NotificationPreferences>) => void;
}

const CivicContext = createContext<CivicContextValue | null>(null);

function formatNow(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

export function CivicProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [authUser, setAuthUser] = useState<AuthenticatedAccount | null>(null);
  const [loginHistory, setLoginHistory] = useState<DbLoginEvent[]>([]);
  const lastSyncedSessionRef = useRef<string | null>(null);
  const [role, setRole] = useState<UserRole>('citizen');
  const [citizen, setCitizen] = useState<CitizenProfile>(() =>
    loadStoredState('citizen', INITIAL_CITIZEN_PROFILE)
  );
  const [applications, setApplications] = useState<ApplicationRecord[]>(() =>
    loadStoredState('applications', INITIAL_APPLICATIONS)
  );
  const [departments, setDepartments] = useState<DepartmentConfig[]>(() =>
    loadStoredState('departments', INITIAL_DEPARTMENTS)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadStoredState('notifications', INITIAL_NOTIFICATIONS)
  );
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences>(() =>
    loadStoredState('notificationPrefs', INITIAL_NOTIFICATION_PREFS)
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    loadStoredState('auditLogs', INITIAL_AUDIT_LOGS)
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_STATE_KEY,
        JSON.stringify({
          citizen,
          applications,
          departments,
          notifications,
          notificationPrefs,
          auditLogs,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [citizen, applications, departments, notifications, notificationPrefs, auditLogs]);

  const applySupabaseUser = useCallback(async (user: User | null, eventType?: string) => {
    if (!user) {
      lastSyncedSessionRef.current = null;
      setAuthUser(null);
      setLoginHistory([]);
      setIsAuthenticated(false);
      setAuthLoading(false);
      return;
    }

    const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
    const appMeta = (user.app_metadata ?? {}) as Record<string, unknown>;
    const rawEmail = user.email ?? null;
    const displayEmail = rawEmail && rawEmail.endsWith('@phone.govflow.local') ? null : rawEmail;
    const phoneValue = user.phone ?? (meta.phone as string | undefined) ?? null;
    const provider =
      (meta.auth_provider as string | undefined) ||
      (appMeta.provider as string | undefined) ||
      (phoneValue && !displayEmail ? 'phone' : 'email');

    const fullName =
      (meta.full_name as string | undefined) ||
      (meta.name as string | undefined) ||
      displayEmail?.split('@')[0] ||
      (phoneValue ? `Citizen ${phoneValue.slice(-4)}` : INITIAL_CITIZEN_PROFILE.fullName);

    const avatarUrl =
      (meta.avatar_url as string | undefined) ||
      (meta.picture as string | undefined) ||
      null;

    const userRole: UserRole = meta.role === 'officer' ? 'officer' : 'citizen';

    setAuthUser({
      id: user.id,
      email: displayEmail,
      phone: phoneValue,
      fullName,
      provider,
      avatarUrl,
    });
    setRole(userRole);
    setIsAuthenticated(true);
    setCitizen((prev) => ({
      ...prev,
      fullName,
      email: displayEmail ?? prev.email,
      phoneMasked: phoneValue ? maskPhoneNumber(phoneValue) : prev.phoneMasked,
      avatarUrl: avatarUrl || ASSET_PATHS.citizenAvatar,
    }));

    const syncKey = `${user.id}:${eventType ?? 'init'}`;
    let dbAvatarUrl: string | null = null;
    if (lastSyncedSessionRef.current !== syncKey && eventType !== 'TOKEN_REFRESHED') {
      lastSyncedSessionRef.current = syncKey;
      const method =
        provider === 'google'
          ? 'google'
          : provider === 'phone' || (phoneValue && !displayEmail)
            ? 'phone_otp'
            : 'email';
      const synced = await syncUserProfileOnLogin(user, method, userRole).catch(() => null);
      dbAvatarUrl = synced?.avatar_url ?? null;
    }

    const resolvedAvatar = dbAvatarUrl || avatarUrl;
    if (resolvedAvatar) {
      setAuthUser((prev) => (prev ? { ...prev, avatarUrl: resolvedAvatar } : prev));
      setCitizen((prev) => ({ ...prev, avatarUrl: resolvedAvatar }));
    }

    const [history, dbApps, dbDocs] = await Promise.all([
      fetchUserLoginHistory(user.id).catch(() => []),
      fetchUserApplications(user.id).catch(() => []),
      fetchUserVaultDocuments(user.id).catch(() => []),
    ]);

    setLoginHistory(history);

    if (dbApps.length > 0) {
      setApplications((prev) => {
        const byId = new Map(prev.map((a) => [a.id, a]));
        for (const app of dbApps) {
          byId.set(app.id, app);
        }
        return Array.from(byId.values());
      });
    }

    if (dbDocs.length > 0) {
      setCitizen((prev) => {
        const existingNames = new Set(prev.vaultDocuments.map((d) => d.id));
        const merged = [...dbDocs.filter((d) => !existingNames.has(d.id)), ...prev.vaultDocuments];
        return { ...prev, vaultDocuments: merged };
      });
    }

    setAuthLoading(false);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      void applySupabaseUser(data.session?.user ?? null, 'INITIAL_SESSION');
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      void applySupabaseUser(session?.user ?? null, event);
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [applySupabaseUser]);

  const logAuditEvent = (action: string, resource: string) => {
    const actor =
      role === 'officer'
        ? `${OFFICER_PROFILE.name} (Officer)`
        : `${citizen.fullName} (Citizen)`;
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}`,
        timestamp: formatNow(),
        actor,
        action,
        resource,
        ipMasked: role === 'officer' ? '10.18.•••.09' : '192.168.•••.41',
      },
      ...prev,
    ]);
  };

  const login = (nextRole: UserRole, email?: string) => {
    setRole(nextRole);
    setIsAuthenticated(true);
    if (email?.trim()) {
      setCitizen((prev) => ({ ...prev, email: email.trim() }));
    }
    logAuditEvent(
      `Authenticated as ${nextRole === 'officer' ? 'Government Officer' : 'Citizen'}`,
      'GovFlow Ai Portal'
    );
  };

  const logout = async () => {
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    lastSyncedSessionRef.current = null;
    setAuthUser(null);
    setLoginHistory([]);
    setIsAuthenticated(false);
  };

  const switchRole = (nextRole: UserRole) => {
    setRole(nextRole);
    setIsAuthenticated(true);
  };

  const updateProfileAvatar = async (file: File): Promise<string> => {
    const { blob, dataUrl } = await resizeImageToAvatar(file, 256);
    let finalUrl = dataUrl;

    if (authUser) {
      finalUrl = await uploadUserAvatar(authUser.id, blob, dataUrl);
      setAuthUser((prev) => (prev ? { ...prev, avatarUrl: finalUrl } : prev));
    }

    setCitizen((prev) => ({ ...prev, avatarUrl: finalUrl }));
    logAuditEvent('Updated Account Profile Picture', 'Unified Identity Vault');
    return finalUrl;
  };

  const resetProfileAvatar = async (): Promise<void> => {
    if (authUser) {
      await clearUserAvatar(authUser.id).catch(() => {});
      setAuthUser((prev) => (prev ? { ...prev, avatarUrl: null } : prev));
    }
    setCitizen((prev) => ({ ...prev, avatarUrl: ASSET_PATHS.citizenAvatar }));
    logAuditEvent('Reset Profile Picture to Default', 'Unified Identity Vault');
  };

  const submitApplication = (input: SubmitApplicationInput): ApplicationRecord => {
    const service = GOVERNMENT_SERVICES.find((s) => s.id === input.serviceId)!;
    const seq = Math.floor(1100 + Math.random() * 8800);
    const id = `GOV-2026-${service.code}-${seq}`;
    const nowStr = formatNow();

    const aiReport = runAIVerification({
      applicationId: id,
      citizenId: citizen.id,
      service,
      formData: input.formData,
      documents: input.selectedDocuments,
      verifiedProfileName: citizen.fullName,
      verifiedProfileAddress: citizen.address,
      existingApplications: applications,
      evaluatedAt: nowStr,
    });

    const initialStatus: ApplicationStatus =
      aiReport.missingDocuments.length > 0 ? 'Awaiting Documents' : 'Officer Review';

    const dept = departments.find((d) => d.id === service.departmentId);
    const assignedOfficer = dept?.officers[0]?.name ?? OFFICER_PROFILE.name;

    const newApp: ApplicationRecord = {
      id,
      serviceId: service.id,
      serviceName: service.name,
      category: service.category,
      departmentId: service.departmentId,
      departmentName: service.departmentName,
      citizenId: citizen.id,
      citizenName: input.formData.applicantFullName.trim(),
      maskedCivicId: '••••-••••-4821',
      submittedAt: nowStr,
      updatedAt: nowStr,
      status: initialStatus,
      estimatedCompletion: service.estimatedProcessingLabel,
      assignedOfficer,
      priority: aiReport.missingDocuments.length > 0 ? 'Attention Required' : 'Standard',
      formData: input.formData,
      documents: input.selectedDocuments,
      aiReport,
      timeline: [
        {
          key: 'submitted',
          label: 'Application Submitted',
          status: 'completed',
          timestamp: nowStr,
          actor: citizen.fullName,
          note: `Submitted via GovFlow Ai with ${input.selectedDocuments.length} attached document(s).`,
        },
        {
          key: 'identity_verified',
          label: 'Identity Verified',
          status: input.formData.consentToShareVerifiedId ? 'completed' : 'attention',
          timestamp: nowStr,
          actor: 'GovFlow Ai Vault',
          note: input.formData.consentToShareVerifiedId
            ? `Explicit consent granted for ${service.departmentName}.`
            : 'Consent not confirmed.',
        },
        {
          key: 'documents_checked',
          label: 'Documents Checked',
          status: aiReport.missingDocuments.length === 0 ? 'completed' : 'attention',
          timestamp: nowStr,
          actor: 'AI Verification Engine',
          note:
            aiReport.missingDocuments.length === 0
              ? 'All mandatory documents matched.'
              : `Missing: ${aiReport.missingDocuments.join(', ')}.`,
        },
        {
          key: 'ai_validated',
          label: 'AI Validation Completed',
          status: 'completed',
          timestamp: nowStr,
          actor: 'AI Verification Engine',
          note: `Completeness ${aiReport.completenessScore}%. ${aiReport.recommendedAction}.`,
        },
        {
          key: 'officer_review',
          label: 'Officer Review',
          status: initialStatus === 'Officer Review' ? 'current' : 'pending',
          actor: assignedOfficer,
          note:
            initialStatus === 'Officer Review'
              ? `Queued for human review by ${assignedOfficer}.`
              : undefined,
        },
        {
          key: 'final_decision',
          label: 'Final Decision',
          status: 'pending',
        },
      ],
      officerNotes: [],
    };

    setApplications((prev) => [newApp, ...prev]);

    if (authUser) {
      void upsertUserApplication(authUser.id, newApp).catch(() => {});
    }

    // Grant departmental consent if explicitly checked during application
    if (input.formData.consentToShareVerifiedId) {
      setCitizen((prev) => ({
        ...prev,
        consents: prev.consents.map((c) =>
          c.departmentId === service.departmentId
            ? { ...c, granted: true, updatedAt: nowStr.slice(0, 10) }
            : c
        ),
      }));
    }

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        type: initialStatus === 'Awaiting Documents' ? 'document_reminder' : 'update',
        title: `Application ${id} submitted`,
        message: `${service.name} completed AI pre-validation (${aiReport.completenessScore}% completeness) and is now "${initialStatus}".`,
        timestamp: 'Just now',
        read: false,
        applicationId: id,
        actionLabel: 'Track Application',
        actionRoute: `/tracking/${id}`,
      },
      ...prev,
    ]);

    logAuditEvent(`Submitted ${service.name}`, id);
    return newApp;
  };

  const reRunAIVerification = (applicationId: string) => {
    const nowStr = formatNow();
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== applicationId) return app;
        const service = GOVERNMENT_SERVICES.find((s) => s.id === app.serviceId);
        if (!service) return app;
        const freshReport = runAIVerification({
          applicationId: app.id,
          citizenId: app.citizenId,
          service,
          formData: app.formData,
          documents: app.documents,
          verifiedProfileName: app.citizenId === citizen.id ? citizen.fullName : app.citizenName,
          verifiedProfileAddress:
            app.citizenId === citizen.id ? citizen.address : app.formData.declaredAddress,
          existingApplications: prev,
          evaluatedAt: nowStr,
        });
        return {
          ...app,
          updatedAt: nowStr,
          aiReport: freshReport,
          status:
            app.status === 'Submitted' || app.status === 'Under AI Review'
              ? freshReport.missingDocuments.length > 0
                ? 'Awaiting Documents'
                : 'Officer Review'
              : app.status,
        };
      })
    );
    logAuditEvent('Executed AI Verification Pre-Check', applicationId);
  };

  const recordOfficerDecision = ({
    applicationId,
    decision,
    reason,
    officerName = OFFICER_PROFILE.name,
  }: OfficerDecisionInput) => {
    const nowStr = formatNow();
    const targetServiceName =
      applications.find((a) => a.id === applicationId)?.serviceName ?? '';

    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== applicationId) return app;

        const updatedTimeline = app.timeline.map((stage) => {
          if (decision === 'Awaiting Documents') {
            if (stage.key === 'documents_checked') {
              return { ...stage, status: 'attention' as const, timestamp: nowStr, actor: officerName, note: reason };
            }
            if (stage.key === 'officer_review') {
              return { ...stage, status: 'pending' as const };
            }
            return stage;
          }
          if (stage.key === 'officer_review') {
            return { ...stage, status: 'completed' as const, timestamp: nowStr, actor: officerName, note: 'Human officer review finalized.' };
          }
          if (stage.key === 'final_decision') {
            return {
              ...stage,
              status: decision === 'Approved' ? ('completed' as const) : ('attention' as const),
              timestamp: nowStr,
              actor: officerName,
              note: `${decision}: ${reason}`,
            };
          }
          return { ...stage, status: stage.status === 'pending' ? ('completed' as const) : stage.status };
        });

        return {
          ...app,
          status: decision,
          updatedAt: nowStr,
          assignedOfficer: officerName,
          estimatedCompletion:
            decision === 'Approved'
              ? `Approved ${nowStr.slice(0, 10)}`
              : decision === 'Rejected'
                ? `Closed ${nowStr.slice(0, 10)}`
                : 'Awaiting citizen upload',
          priority: decision === 'Awaiting Documents' ? 'Attention Required' : 'Standard',
          timeline: updatedTimeline,
          officerNotes: [
            {
              id: `note-${Date.now()}`,
              author: officerName,
              timestamp: nowStr,
              action: decision,
              reason,
            },
            ...app.officerNotes,
          ],
        };
      })
    );

    const notifType =
      decision === 'Approved'
        ? 'approval'
        : decision === 'Rejected'
          ? 'rejection'
          : 'officer_request';

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        type: notifType,
        title:
          decision === 'Approved'
            ? `${targetServiceName || applicationId} Approved`
            : decision === 'Rejected'
              ? `${targetServiceName || applicationId} Declined`
              : `Additional document requested for ${applicationId}`,
        message: `${officerName} recorded: "${reason}"`,
        timestamp: 'Just now',
        read: false,
        applicationId,
        actionLabel: 'View Decision',
        actionRoute: `/tracking/${applicationId}`,
      },
      ...prev,
    ]);

    logAuditEvent(`Officer Decision: ${decision}`, applicationId);
  };

  const assignOfficer = (applicationId: string, officerName: string) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === applicationId
          ? { ...app, assignedOfficer: officerName, updatedAt: formatNow() }
          : app
      )
    );
    logAuditEvent(`Assigned Officer ${officerName}`, applicationId);
  };

  const uploadMissingDocument = (applicationId: string, docName: string) => {
    const nowStr = formatNow();
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== applicationId) return app;
        const service = GOVERNMENT_SERVICES.find((s) => s.id === app.serviceId)!;
        const nextDocs: SubmittedDocument[] = [
          ...app.documents,
          {
            id: `doc-${Date.now()}`,
            name: docName,
            category: 'Supplementary',
            uploadedAt: nowStr.slice(0, 10),
            verified: true,
            source: 'Direct Upload',
            checksum: `sha256:${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 5)}`,
          },
        ];
        const freshReport = runAIVerification({
          applicationId: app.id,
          citizenId: app.citizenId,
          service,
          formData: app.formData,
          documents: nextDocs,
          verifiedProfileName: citizen.fullName,
          verifiedProfileAddress: citizen.address,
          existingApplications: prev,
          evaluatedAt: nowStr,
        });
        const nextStatus: ApplicationStatus =
          freshReport.missingDocuments.length === 0 ? 'Officer Review' : 'Awaiting Documents';

        return {
          ...app,
          documents: nextDocs,
          aiReport: freshReport,
          status: nextStatus,
          updatedAt: nowStr,
          priority: nextStatus === 'Officer Review' ? 'Priority' : 'Attention Required',
          timeline: app.timeline.map((stage) => {
            if (stage.key === 'documents_checked') {
              return {
                ...stage,
                status: freshReport.missingDocuments.length === 0 ? 'completed' : 'attention',
                timestamp: nowStr,
                actor: 'AI Verification Engine',
                note: `Uploaded ${docName}. Completeness now ${freshReport.completenessScore}%.`,
              };
            }
            if (stage.key === 'officer_review' && nextStatus === 'Officer Review') {
              return { ...stage, status: 'current', timestamp: nowStr, actor: app.assignedOfficer };
            }
            return stage;
          }),
        };
      })
    );
    logAuditEvent(`Uploaded Supplementary Document (${docName})`, applicationId);
  };

  const toggleConsent = (departmentId: string) => {
    const nowDate = formatNow().slice(0, 10);
    const existing = citizen.consents.find((c) => c.departmentId === departmentId);
    const deptName = existing?.departmentName ?? departmentId;
    const nextState = existing ? !existing.granted : true;
    setCitizen((prev) => ({
      ...prev,
      consents: prev.consents.map((c) =>
        c.departmentId !== departmentId
          ? c
          : {
              ...c,
              granted: nextState,
              updatedAt: nextState ? nowDate : 'Revoked ' + nowDate,
            }
      ),
    }));
    logAuditEvent(
      nextState ? 'Granted Interdepartmental Consent' : 'Revoked Interdepartmental Consent',
      deptName
    );
  };

  const addVaultDocument = (name: string, issuer: string) => {
    const today = formatNow().slice(0, 10);
    const newDoc = {
      id: `vdoc-${Date.now()}`,
      name,
      issuer,
      verifiedAt: today,
      expiresAt: '2029-11-29',
      status: 'Pending' as const,
      maskedNumber: `DOC-•••-${Math.floor(1000 + Math.random() * 9000)}`,
      fileSize: '940 KB · Encrypted AES-256',
    };
    setCitizen((prev) => ({
      ...prev,
      vaultDocuments: [newDoc, ...prev.vaultDocuments],
    }));
    if (authUser) {
      void insertUserVaultDocument(authUser.id, newDoc).catch(() => {});
    }
    logAuditEvent('Uploaded Encrypted Vault Document', name);
  };

  const updateVerificationState = (nextState: IdentityVerificationState) => {
    setCitizen((prev) => ({
      ...prev,
      verificationState: nextState,
      lastVerifiedAt: nextState === 'Verified' ? formatNow() : prev.lastVerifiedAt,
    }));
    logAuditEvent(`Identity Status Updated to ${nextState}`, 'Unified Identity Vault');
  };

  const toggleMfa = () => {
    setCitizen((prev) => ({ ...prev, mfaEnabled: !prev.mfaEnabled }));
    logAuditEvent('Updated Multi-Factor Authentication Setting', 'Account Security');
  };

  const revokeSession = (sessionId: string) => {
    setCitizen((prev) => ({
      ...prev,
      activeSessions: prev.activeSessions.filter((s) => s.id !== sessionId),
    }));
    logAuditEvent('Revoked Remote Device Session', sessionId);
  };

  const toggleDepartmentRule = (departmentId: string, ruleId: string) => {
    setDepartments((prev) =>
      prev.map((dept) =>
        dept.id !== departmentId
          ? dept
          : {
              ...dept,
              eligibilityRules: dept.eligibilityRules.map((r) =>
                r.id === ruleId ? { ...r, active: !r.active } : r
              ),
            }
      )
    );
    logAuditEvent('Updated Eligibility Rule Status', `${departmentId}/${ruleId}`);
  };

  const addDepartmentRule = (departmentId: string, name: string, condition: string) => {
    setDepartments((prev) =>
      prev.map((dept) =>
        dept.id !== departmentId
          ? dept
          : {
              ...dept,
              eligibilityRules: [
                ...dept.eligibilityRules,
                { id: `rule-${Date.now()}`, name, condition, active: true },
              ],
            }
      )
    );
    logAuditEvent(`Added Eligibility Rule: ${name}`, departmentId);
  };

  const updateDepartmentSla = (departmentId: string, slaDays: number) => {
    setDepartments((prev) =>
      prev.map((dept) => (dept.id === departmentId ? { ...dept, slaDays } : dept))
    );
    logAuditEvent(`Updated Processing SLA to ${slaDays} days`, departmentId);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const updateNotificationPrefs = (patch: Partial<NotificationPreferences>) => {
    setNotificationPrefs((prev) => ({ ...prev, ...patch }));
  };

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  return (
    <CivicContext.Provider
      value={{
        isAuthenticated,
        authLoading,
        authUser,
        loginHistory,
        supabaseReady: isSupabaseConfigured,
        role,
        login,
        logout,
        switchRole,
        updateProfileAvatar,
        resetProfileAvatar,
        citizen,
        officer: OFFICER_PROFILE,
        services: GOVERNMENT_SERVICES,
        applications,
        departments,
        notifications,
        notificationPrefs,
        auditLogs,
        unreadCount,
        submitApplication,
        reRunAIVerification,
        recordOfficerDecision,
        assignOfficer,
        uploadMissingDocument,
        toggleConsent,
        addVaultDocument,
        updateVerificationState,
        toggleMfa,
        revokeSession,
        logAuditEvent,
        toggleDepartmentRule,
        addDepartmentRule,
        updateDepartmentSla,
        markNotificationRead,
        markAllNotificationsRead,
        updateNotificationPrefs,
      }}
    >
      {children}
    </CivicContext.Provider>
  );
}

export function useCivic(): CivicContextValue {
  const ctx = useContext(CivicContext);
  if (!ctx) throw new Error('useCivic must be used within CivicProvider');
  return ctx;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export type UserRole = 'citizen' | 'officer';

export type IdentityVerificationState =
  | 'Not Verified'
  | 'Verification Pending'
  | 'Verified'
  | 'Action Required';

export type ApplicationStatus =
  | 'Submitted'
  | 'Under AI Review'
  | 'Awaiting Documents'
  | 'Officer Review'
  | 'Approved'
  | 'Rejected';

export type ServiceCategory =
  | 'Birth & Death Certificates'
  | 'Income Certificates'
  | 'Caste Certificates'
  | 'Residence Certificates'
  | 'Business Permits'
  | 'Trade Licences'
  | 'Building Permissions'
  | 'Driving Licences'
  | 'Pension Schemes'
  | 'Healthcare Benefits'
  | 'Education Scholarships'
  | 'Land & Property Records';

export interface GovernmentService {
  id: string;
  code: string;
  name: string;
  category: ServiceCategory;
  departmentId: string;
  departmentName: string;
  shortDescription: string;
  eligibility: string[];
  requiredDocuments: string[];
  estimatedProcessingDays: number;
  estimatedProcessingLabel: string;
  feeAmount: number;
  feeLabel: string;
  popularityScore: number;
  iconName:
    | 'FileBadge'
    | 'Wallet'
    | 'ShieldCheck'
    | 'Home'
    | 'Briefcase'
    | 'Store'
    | 'Building2'
    | 'Car'
    | 'HeartHandshake'
    | 'Stethoscope'
    | 'GraduationCap'
    | 'Landmark';
  requiresIncomeLimit?: number;
  requiresMinAge?: number;
  requiresResidencyYears?: number;
}

export interface TimelineStage {
  key:
    | 'submitted'
    | 'identity_verified'
    | 'documents_checked'
    | 'ai_validated'
    | 'officer_review'
    | 'final_decision';
  label: string;
  status: 'completed' | 'current' | 'pending' | 'attention';
  timestamp?: string;
  actor?: string;
  note?: string;
}

export interface SubmittedDocument {
  id: string;
  name: string;
  category: string;
  uploadedAt: string;
  verified: boolean;
  source: 'Verified Vault' | 'Direct Upload';
  checksum: string;
}

export interface AIVerificationFinding {
  id: string;
  type: 'pass' | 'warning' | 'error';
  category: 'Documents' | 'Eligibility' | 'Duplicate' | 'Consistency';
  title: string;
  detail: string;
}

export interface AIVerificationReport {
  completenessScore: number;
  missingDocuments: string[];
  duplicateDetected: boolean;
  duplicateRefId?: string;
  eligibilityPassed: boolean;
  inconsistencies: string[];
  findings: AIVerificationFinding[];
  summary: string;
  recommendedAction: 'Ready for Officer Approval' | 'Request Missing Documents' | 'Flag for Manual Audit';
  requiresHumanDecision: true;
  evaluatedAt: string;
}

export interface ApplicationFormData {
  applicantFullName: string;
  declaredAddress: string;
  annualIncome?: number;
  applicantAge?: number;
  residencyYears?: number;
  purpose: string;
  consentToShareVerifiedId: boolean;
}

export interface ApplicationRecord {
  id: string;
  serviceId: string;
  serviceName: string;
  category: ServiceCategory;
  departmentId: string;
  departmentName: string;
  citizenId: string;
  citizenName: string;
  maskedCivicId: string;
  submittedAt: string;
  updatedAt: string;
  status: ApplicationStatus;
  estimatedCompletion: string;
  assignedOfficer: string;
  priority: 'Standard' | 'Priority' | 'Attention Required';
  formData: ApplicationFormData;
  documents: SubmittedDocument[];
  aiReport: AIVerificationReport;
  timeline: TimelineStage[];
  officerNotes: {
    id: string;
    author: string;
    timestamp: string;
    action: string;
    reason: string;
  }[];
}

export interface VaultDocument {
  id: string;
  name: string;
  issuer: string;
  verifiedAt: string;
  expiresAt: string;
  status: 'Verified' | 'Pending' | 'Action Required';
  maskedNumber: string;
  fileSize: string;
}

export interface DepartmentConsent {
  departmentId: string;
  departmentName: string;
  scope: string;
  granted: boolean;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  resource: string;
  ipMasked: string;
}

export interface CitizenProfile {
  id: string;
  fullName: string;
  email: string;
  phoneMasked: string;
  civicIdFull: string;
  address: string;
  dateOfBirth: string;
  annualIncomeDeclared: number;
  residencyYears: number;
  avatarUrl: string;
  verificationState: IdentityVerificationState;
  mfaEnabled: boolean;
  lastVerifiedAt: string;
  vaultDocuments: VaultDocument[];
  consents: DepartmentConsent[];
  activeSessions: {
    id: string;
    device: string;
    location: string;
    lastActive: string;
    current: boolean;
  }[];
}

export interface DepartmentRule {
  id: string;
  name: string;
  condition: string;
  active: boolean;
}

export interface DepartmentConfig {
  id: string;
  name: string;
  shortName: string;
  headOfficer: string;
  slaDays: number;
  autoPreCheckEnabled: boolean;
  interdeptSharingMode: 'Explicit Citizen Consent Only' | 'Restricted Statutory Audit';
  officers: {
    id: string;
    name: string;
    title: string;
    activeCases: number;
    status: 'Available' | 'In Review';
  }[];
  requiredBaseDocs: string[];
  eligibilityRules: DepartmentRule[];
}

export interface NotificationItem {
  id: string;
  type: 'update' | 'document_reminder' | 'approval' | 'rejection' | 'officer_request';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  applicationId?: string;
  actionLabel?: string;
  actionRoute?: string;
}

export interface NotificationPreferences {
  emailUpdates: boolean;
  smsUrgentAlerts: boolean;
  documentReminders: boolean;
  securityAuditAlerts: boolean;
}

export type AssistantLanguage = 'en' | 'es' | 'fr' | 'hi';

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  language: AssistantLanguage;
  suggestedServiceId?: string;
  eligibilityChecklist?: string[];
  requiredDocuments?: string[];
  canStartGuidedApply?: boolean;
  createdApplicationId?: string;
  quickReplies?: string[];
}

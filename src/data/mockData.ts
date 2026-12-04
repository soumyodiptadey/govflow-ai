import type {
  ApplicationRecord,
  AuditLogEntry,
  CitizenProfile,
  DepartmentConfig,
  GovernmentService,
  NotificationItem,
  NotificationPreferences,
} from '../types/civic';
import { runAIVerification } from '../utils/verificationEngine';

export const ASSET_PATHS = {
  heroIllustration: '/src/assets/images/hero_civic_platform_1796015701114.jpg',
  citizenAvatar: '/src/assets/images/avatar_citizen_1796015702375.jpg',
  officerAvatar: '/src/assets/images/avatar_officer_1796015703808.jpg',
  identityVaultVisual: '/src/assets/images/civic_identity_vault_1796015703875.jpg',
};

export const OFFICER_PROFILE = {
  id: 'off-204',
  name: 'David Chen',
  title: 'Senior Adjudication Officer',
  department: 'Revenue & Civil Registry',
  badgeId: 'OFF-8824',
  email: 'd.chen@govflow.gov.demo',
  avatarUrl: ASSET_PATHS.officerAvatar,
};

export const GOVERNMENT_SERVICES: GovernmentService[] = [
  {
    id: 'srv-income',
    code: 'INC',
    name: 'Income Certificate',
    category: 'Income Certificates',
    departmentId: 'dept-revenue',
    departmentName: 'Revenue & Civil Registry',
    shortDescription:
      'Official annual household income attestation accepted for welfare schemes, educational grants, and public housing.',
    eligibility: [
      'Verified resident within municipal jurisdiction',
      'Annual household income declared with verifiable tax or payroll statement',
      'Applicant age 18 or older (or legal guardian)',
    ],
    requiredDocuments: [
      'National Civic Identity',
      'Proof of Residential Address',
      'Annual Tax Return or Payroll Statement',
    ],
    estimatedProcessingDays: 2,
    estimatedProcessingLabel: '1–2 business days',
    feeAmount: 0,
    feeLabel: 'No fee',
    popularityScore: 98,
    iconName: 'Wallet',
    requiresIncomeLimit: 800000,
    requiresMinAge: 18,
  },
  {
    id: 'srv-birth',
    code: 'BRC',
    name: 'Birth & Death Certificate Copy',
    category: 'Birth & Death Certificates',
    departmentId: 'dept-revenue',
    departmentName: 'Revenue & Civil Registry',
    shortDescription:
      'Digitally signed vital record extract with verifiable cryptographic QR seal for passport and civil use.',
    eligibility: [
      'Direct registrant, parent, spouse, or authorized legal representative',
      'Event registered in municipal vital records ledger',
    ],
    requiredDocuments: [
      'National Civic Identity',
      'Hospital Discharge or Vital Record Reference',
    ],
    estimatedProcessingDays: 1,
    estimatedProcessingLabel: 'Within 24 hours',
    feeAmount: 100,
    feeLabel: '₹100',
    popularityScore: 95,
    iconName: 'FileBadge',
  },
  {
    id: 'srv-caste',
    code: 'CST',
    name: 'Community & Caste Certificate',
    category: 'Caste Certificates',
    departmentId: 'dept-welfare',
    departmentName: 'Social Welfare & Inclusion',
    shortDescription:
      'Verified community status certification for statutory education reservations and public sector benefits.',
    eligibility: [
      'Resident citizen belonging to a notified eligible community',
      'Supporting ancestral or parental civil registry record',
    ],
    requiredDocuments: [
      'National Civic Identity',
      'Proof of Residential Address',
      'Parental Civil Registry Extract',
    ],
    estimatedProcessingDays: 4,
    estimatedProcessingLabel: '3–4 business days',
    feeAmount: 0,
    feeLabel: 'No fee',
    popularityScore: 84,
    iconName: 'ShieldCheck',
  },
  {
    id: 'srv-residence',
    code: 'RES',
    name: 'Residence & Domicile Certificate',
    category: 'Residence Certificates',
    departmentId: 'dept-revenue',
    departmentName: 'Revenue & Civil Registry',
    shortDescription:
      'Authenticated proof of continuous residency within the state or municipal district.',
    eligibility: [
      'Continuous residency for at least 1 year at declared address',
      'Verified municipal utility or lease registration',
    ],
    requiredDocuments: [
      'National Civic Identity',
      'Proof of Residential Address',
      'Municipal Utility Bill or Lease Agreement',
    ],
    estimatedProcessingDays: 2,
    estimatedProcessingLabel: '1–2 business days',
    feeAmount: 50,
    feeLabel: '₹50',
    popularityScore: 91,
    iconName: 'Home',
    requiresResidencyYears: 1,
  },
  {
    id: 'srv-business',
    code: 'BUS',
    name: 'Small Business Operating Permit',
    category: 'Business Permits',
    departmentId: 'dept-commerce',
    departmentName: 'Commerce & Trade Licensing',
    shortDescription:
      'Unified single-window operating clearance for sole proprietorships, studios, and local enterprises.',
    eligibility: [
      'Registered commercial entity or sole proprietor aged 18+',
      'Compliant commercial or home-office zoning classification',
    ],
    requiredDocuments: [
      'National Civic Identity',
      'Commercial Zoning Clearance',
      'Tax Registration Number',
    ],
    estimatedProcessingDays: 3,
    estimatedProcessingLabel: '2–3 business days',
    feeAmount: 500,
    feeLabel: '₹500',
    popularityScore: 89,
    iconName: 'Briefcase',
    requiresMinAge: 18,
  },
  {
    id: 'srv-trade',
    code: 'TRD',
    name: 'Commercial Trade Licence',
    category: 'Trade Licences',
    departmentId: 'dept-commerce',
    departmentName: 'Commerce & Trade Licensing',
    shortDescription:
      'Annual municipal trade authorization for retail storefronts, food services, and wholesale operations.',
    eligibility: [
      'Valid premises occupancy certificate or commercial lease',
      'Safety and municipal sanitation compliance self-declaration',
    ],
    requiredDocuments: [
      'National Civic Identity',
      'Commercial Lease or Title Deed',
      'Fire & Safety Compliance Declaration',
    ],
    estimatedProcessingDays: 4,
    estimatedProcessingLabel: '3–5 business days',
    feeAmount: 1500,
    feeLabel: '₹1,500',
    popularityScore: 82,
    iconName: 'Store',
  },
  {
    id: 'srv-building',
    code: 'BLD',
    name: 'Residential Building Permission',
    category: 'Building Permissions',
    departmentId: 'dept-urban',
    departmentName: 'Urban Planning & Housing',
    shortDescription:
      'Automated zoning pre-check and structural approval for new residential builds and extensions.',
    eligibility: [
      'Verified land owner or authorized developer with title record',
      'Licensed architect structural plan submission',
    ],
    requiredDocuments: [
      'National Civic Identity',
      'Land Title & Parcel Survey',
      'Architectural Blueprint PDF',
    ],
    estimatedProcessingDays: 7,
    estimatedProcessingLabel: '5–7 business days',
    feeAmount: 2500,
    feeLabel: '₹2,500',
    popularityScore: 76,
    iconName: 'Building2',
  },
  {
    id: 'srv-driving',
    code: 'DRV',
    name: 'Driving Licence Renewal',
    category: 'Driving Licences',
    departmentId: 'dept-transport',
    departmentName: 'Transport & Mobility',
    shortDescription:
      'Fast-track renewal of standard passenger vehicle driving licence with digital wallet credential.',
    eligibility: [
      'Existing licence within 90 days of expiration or recently expired',
      'Applicant aged 18 or older with cleared medical/vision attestation',
    ],
    requiredDocuments: [
      'National Civic Identity',
      'Proof of Residential Address',
      'Vision Screening Certificate',
    ],
    estimatedProcessingDays: 2,
    estimatedProcessingLabel: '1–2 business days',
    feeAmount: 400,
    feeLabel: '₹400',
    popularityScore: 94,
    iconName: 'Car',
    requiresMinAge: 18,
  },
  {
    id: 'srv-pension',
    code: 'PEN',
    name: 'Senior Citizen Pension Enrolment',
    category: 'Pension Schemes',
    departmentId: 'dept-welfare',
    departmentName: 'Social Welfare & Inclusion',
    shortDescription:
      'Monthly direct-deposit pension benefit for eligible senior residents with automatic income verification.',
    eligibility: [
      'Resident aged 60 or older',
      'Annual individual income below ₹3,00,000 threshold',
    ],
    requiredDocuments: [
      'National Civic Identity',
      'Proof of Residential Address',
      'Bank Direct-Deposit Mandate',
    ],
    estimatedProcessingDays: 5,
    estimatedProcessingLabel: '4–5 business days',
    feeAmount: 0,
    feeLabel: 'No fee',
    popularityScore: 87,
    iconName: 'HeartHandshake',
    requiresIncomeLimit: 300000,
    requiresMinAge: 60,
  },
  {
    id: 'srv-healthcare',
    code: 'HLT',
    name: 'Public Healthcare Coverage Card',
    category: 'Healthcare Benefits',
    departmentId: 'dept-health',
    departmentName: 'Health & Education Services',
    shortDescription:
      'Unified digital health benefit ID providing subsidized primary care, diagnostics, and prescriptions.',
    eligibility: [
      'Verified resident citizen or dependent family member',
      'Household income within tier guidelines (₹5,00,000 ceiling)',
    ],
    requiredDocuments: [
      'National Civic Identity',
      'Proof of Residential Address',
      'Annual Tax Return or Payroll Statement',
    ],
    estimatedProcessingDays: 2,
    estimatedProcessingLabel: '1–2 business days',
    feeAmount: 0,
    feeLabel: 'No fee',
    popularityScore: 93,
    iconName: 'Stethoscope',
    requiresIncomeLimit: 500000,
  },
  {
    id: 'srv-scholarship',
    code: 'SCH',
    name: 'Merit & Need Education Scholarship',
    category: 'Education Scholarships',
    departmentId: 'dept-health',
    departmentName: 'Health & Education Services',
    shortDescription:
      'Annual tuition assistance grant for accredited undergraduate, technical, and vocational students.',
    eligibility: [
      'Enrolled full-time in an accredited institution',
      'Household annual income below ₹8,00,000',
    ],
    requiredDocuments: [
      'National Civic Identity',
      'Academic Enrolment Verification',
      'Annual Tax Return or Payroll Statement',
    ],
    estimatedProcessingDays: 5,
    estimatedProcessingLabel: '4–6 business days',
    feeAmount: 0,
    feeLabel: 'No fee',
    popularityScore: 90,
    iconName: 'GraduationCap',
    requiresIncomeLimit: 800000,
  },
  {
    id: 'srv-land',
    code: 'LND',
    name: 'Land & Property Registry Extract',
    category: 'Land & Property Records',
    departmentId: 'dept-urban',
    departmentName: 'Urban Planning & Housing',
    shortDescription:
      'Certified parcel ownership history, encumbrance status, and digitized deed verification.',
    eligibility: [
      'Verified citizen or authorized property title holder',
      'Valid municipal parcel identification number',
    ],
    requiredDocuments: [
      'National Civic Identity',
      'Municipal Parcel Number Reference',
    ],
    estimatedProcessingDays: 1,
    estimatedProcessingLabel: 'Within 24 hours',
    feeAmount: 250,
    feeLabel: '₹250',
    popularityScore: 85,
    iconName: 'Landmark',
  },
];

export const INITIAL_CITIZEN_PROFILE: CitizenProfile = {
  id: 'cit-1001',
  fullName: 'Maya Patel',
  email: 'maya.patel@civicmail.demo',
  phoneMasked: '+91 •••••-••419',
  civicIdFull: 'CIV-9042-7718-4821',
  address: '42 Park Street, Salt Lake Sector V, Kolkata, WB 700091',
  dateOfBirth: '1994-06-14',
  annualIncomeDeclared: 480000,
  residencyYears: 6,
  avatarUrl: ASSET_PATHS.citizenAvatar,
  verificationState: 'Verified',
  mfaEnabled: true,
  lastVerifiedAt: '2026-11-12 09:40',
  vaultDocuments: [
    {
      id: 'vdoc-1',
      name: 'National Civic Identity',
      issuer: 'Civil Identity Authority',
      verifiedAt: '2026-11-12',
      expiresAt: '2034-11-12',
      status: 'Verified',
      maskedNumber: '••••-••••-4821',
      fileSize: '1.2 MB · Encrypted AES-256',
    },
    {
      id: 'vdoc-2',
      name: 'Proof of Residential Address',
      issuer: 'Municipal Utilities Registry',
      verifiedAt: '2026-11-12',
      expiresAt: '2027-11-12',
      status: 'Verified',
      maskedNumber: 'ADDR-•••-97205',
      fileSize: '840 KB · Encrypted AES-256',
    },
    {
      id: 'vdoc-3',
      name: 'Annual Tax Return or Payroll Statement',
      issuer: 'Department of Revenue',
      verifiedAt: '2026-10-03',
      expiresAt: '2027-04-15',
      status: 'Verified',
      maskedNumber: 'TAX-2026-•••71',
      fileSize: '1.9 MB · Encrypted AES-256',
    },
    {
      id: 'vdoc-4',
      name: 'Vision Screening Certificate',
      issuer: 'Public Optometry Board',
      verifiedAt: '2026-11-24',
      expiresAt: '2028-11-24',
      status: 'Pending',
      maskedNumber: 'VIS-•••-304',
      fileSize: '510 KB · Encrypted AES-256',
    },
  ],
  consents: [
    {
      departmentId: 'dept-revenue',
      departmentName: 'Revenue & Civil Registry',
      scope: 'Verified Name, Address & Tax Income Band',
      granted: true,
      updatedAt: '2026-11-18',
    },
    {
      departmentId: 'dept-transport',
      departmentName: 'Transport & Mobility',
      scope: 'Verified Name, Date of Birth & Address',
      granted: true,
      updatedAt: '2026-11-22',
    },
    {
      departmentId: 'dept-commerce',
      departmentName: 'Commerce & Trade Licensing',
      scope: 'Verified Identity & Business Contact',
      granted: false,
      updatedAt: 'Not granted',
    },
    {
      departmentId: 'dept-health',
      departmentName: 'Health & Education Services',
      scope: 'Verified Identity & Household Income Band',
      granted: false,
      updatedAt: 'Not granted',
    },
    {
      departmentId: 'dept-urban',
      departmentName: 'Urban Planning & Housing',
      scope: 'Verified Identity & Parcel Ownership Match',
      granted: false,
      updatedAt: 'Not granted',
    },
    {
      departmentId: 'dept-welfare',
      departmentName: 'Social Welfare & Inclusion',
      scope: 'Verified Identity & Eligibility Attestation',
      granted: false,
      updatedAt: 'Not granted',
    },
  ],
  activeSessions: [
    {
      id: 'sess-1',
      device: 'MacBook Pro · Safari 19',
      location: 'Kolkata, WB',
      lastActive: 'Active now',
      current: true,
    },
    {
      id: 'sess-2',
      device: 'iPhone 16 Pro · GovFlow Ai Mobile',
      location: 'Kolkata, WB',
      lastActive: '2 hours ago',
      current: false,
    },
  ],
};

export const INITIAL_DEPARTMENTS: DepartmentConfig[] = [
  {
    id: 'dept-revenue',
    name: 'Revenue & Civil Registry',
    shortName: 'Revenue',
    headOfficer: 'David Chen',
    slaDays: 2,
    autoPreCheckEnabled: true,
    interdeptSharingMode: 'Explicit Citizen Consent Only',
    officers: [
      { id: 'off-204', name: 'David Chen', title: 'Senior Adjudication Officer', activeCases: 14, status: 'Available' },
      { id: 'off-208', name: 'Priya Nair', title: 'Civil Records Verifier', activeCases: 11, status: 'In Review' },
    ],
    requiredBaseDocs: ['National Civic Identity', 'Proof of Residential Address'],
    eligibilityRules: [
      { id: 'r-rev-1', name: 'Household income ceiling check', condition: 'Declared annual income <= ₹8,00,000', active: true },
      { id: 'r-rev-2', name: 'Verified domicile cross-match', condition: 'Address must match utility or civic vault record', active: true },
      { id: 'r-rev-3', name: 'Duplicate active certificate block', condition: 'Flag if same citizen has open filing within 30 days', active: true },
    ],
  },
  {
    id: 'dept-commerce',
    name: 'Commerce & Trade Licensing',
    shortName: 'Commerce',
    headOfficer: 'Elena Rostova',
    slaDays: 3,
    autoPreCheckEnabled: true,
    interdeptSharingMode: 'Explicit Citizen Consent Only',
    officers: [
      { id: 'off-301', name: 'Elena Rostova', title: 'Licensing Director', activeCases: 9, status: 'Available' },
      { id: 'off-305', name: 'Marcus Vance', title: 'Trade Compliance Officer', activeCases: 12, status: 'In Review' },
    ],
    requiredBaseDocs: ['National Civic Identity', 'Commercial Zoning Clearance'],
    eligibilityRules: [
      { id: 'r-com-1', name: 'Applicant legal age verification', condition: 'Proprietor age >= 18 years', active: true },
      { id: 'r-com-2', name: 'Fire & safety attestation required', condition: 'Mandatory for commercial premises > 500 sq ft', active: true },
    ],
  },
  {
    id: 'dept-urban',
    name: 'Urban Planning & Housing',
    shortName: 'Urban',
    headOfficer: 'Samuel Okafor',
    slaDays: 6,
    autoPreCheckEnabled: true,
    interdeptSharingMode: 'Restricted Statutory Audit',
    officers: [
      { id: 'off-402', name: 'Samuel Okafor', title: 'Chief Zoning Reviewer', activeCases: 16, status: 'In Review' },
    ],
    requiredBaseDocs: ['National Civic Identity', 'Land Title & Parcel Survey'],
    eligibilityRules: [
      { id: 'r-urb-1', name: 'Parcel title ownership match', condition: 'Owner name must align with land registry extract', active: true },
      { id: 'r-urb-2', name: 'Licensed architect stamp check', condition: 'PDF submission must carry active license seal', active: true },
    ],
  },
  {
    id: 'dept-transport',
    name: 'Transport & Mobility',
    shortName: 'Transport',
    headOfficer: 'Hannah Lindqvist',
    slaDays: 2,
    autoPreCheckEnabled: true,
    interdeptSharingMode: 'Explicit Citizen Consent Only',
    officers: [
      { id: 'off-501', name: 'Hannah Lindqvist', title: 'Motor Licensing Lead', activeCases: 18, status: 'Available' },
    ],
    requiredBaseDocs: ['National Civic Identity', 'Vision Screening Certificate'],
    eligibilityRules: [
      { id: 'r-trn-1', name: 'Minimum driving age check', condition: 'Applicant age >= 18 years', active: true },
      { id: 'r-trn-2', name: 'Vision validity window', condition: 'Screening dated within last 12 months', active: true },
    ],
  },
  {
    id: 'dept-welfare',
    name: 'Social Welfare & Inclusion',
    shortName: 'Welfare',
    headOfficer: 'Arjun Deshmukh',
    slaDays: 4,
    autoPreCheckEnabled: true,
    interdeptSharingMode: 'Explicit Citizen Consent Only',
    officers: [
      { id: 'off-601', name: 'Arjun Deshmukh', title: 'Benefits Adjudicator', activeCases: 13, status: 'Available' },
    ],
    requiredBaseDocs: ['National Civic Identity', 'Proof of Residential Address'],
    eligibilityRules: [
      { id: 'r-wel-1', name: 'Senior pension age threshold', condition: 'Applicant age >= 60 years', active: true },
      { id: 'r-wel-2', name: 'Means-tested income band', condition: 'Annual income <= ₹3,00,000', active: true },
    ],
  },
  {
    id: 'dept-health',
    name: 'Health & Education Services',
    shortName: 'Health & Ed',
    headOfficer: 'Dr. Clara Morales',
    slaDays: 3,
    autoPreCheckEnabled: true,
    interdeptSharingMode: 'Explicit Citizen Consent Only',
    officers: [
      { id: 'off-701', name: 'Dr. Clara Morales', title: 'Public Benefits Director', activeCases: 10, status: 'Available' },
    ],
    requiredBaseDocs: ['National Civic Identity', 'Annual Tax Return or Payroll Statement'],
    eligibilityRules: [
      { id: 'r-hlt-1', name: 'Healthcare coverage income band', condition: 'Household income <= ₹5,00,000', active: true },
      { id: 'r-hlt-2', name: 'Accredited institution enrolment', condition: 'Active semester verification for scholarships', active: true },
    ],
  },
];

function buildInitialApplications(): ApplicationRecord[] {
  const srvIncome = GOVERNMENT_SERVICES.find((s) => s.id === 'srv-income')!;
  const srvDriving = GOVERNMENT_SERVICES.find((s) => s.id === 'srv-driving')!;
  const srvResidence = GOVERNMENT_SERVICES.find((s) => s.id === 'srv-residence')!;
  const srvBusiness = GOVERNMENT_SERVICES.find((s) => s.id === 'srv-business')!;
  const srvHealthcare = GOVERNMENT_SERVICES.find((s) => s.id === 'srv-healthcare')!;
  const srvTrade = GOVERNMENT_SERVICES.find((s) => s.id === 'srv-trade')!;
  const srvPension = GOVERNMENT_SERVICES.find((s) => s.id === 'srv-pension')!;

  const apps: ApplicationRecord[] = [];

  // 1. Approved - Residence Certificate (Maya Patel)
  const app1Docs = [
    { id: 'd-101', name: 'National Civic Identity', category: 'Identity', uploadedAt: '2026-11-18', verified: true, source: 'Verified Vault' as const, checksum: 'sha256:9f3a...1c4' },
    { id: 'd-102', name: 'Proof of Residential Address', category: 'Address', uploadedAt: '2026-11-18', verified: true, source: 'Verified Vault' as const, checksum: 'sha256:4a8e...9b2' },
    { id: 'd-103', name: 'Municipal Utility Bill or Lease Agreement', category: 'Domicile', uploadedAt: '2026-11-18', verified: true, source: 'Direct Upload' as const, checksum: 'sha256:7c2d...8e1' },
  ];
  const app1Form = {
    applicantFullName: 'Maya Patel',
    declaredAddress: INITIAL_CITIZEN_PROFILE.address,
    residencyYears: 6,
    applicantAge: 32,
    purpose: 'Municipal library & state tuition residency confirmation',
    consentToShareVerifiedId: true,
  };
  apps.push({
    id: 'GOV-2026-RES-1018',
    serviceId: srvResidence.id,
    serviceName: srvResidence.name,
    category: srvResidence.category,
    departmentId: srvResidence.departmentId,
    departmentName: srvResidence.departmentName,
    citizenId: INITIAL_CITIZEN_PROFILE.id,
    citizenName: INITIAL_CITIZEN_PROFILE.fullName,
    maskedCivicId: '••••-••••-4821',
    submittedAt: '2026-11-18 10:14',
    updatedAt: '2026-11-19 14:32',
    status: 'Approved',
    estimatedCompletion: 'Completed Nov 19, 2026',
    assignedOfficer: 'David Chen',
    priority: 'Standard',
    formData: app1Form,
    documents: app1Docs,
    aiReport: runAIVerification({
      applicationId: 'GOV-2026-RES-1018',
      citizenId: INITIAL_CITIZEN_PROFILE.id,
      service: srvResidence,
      formData: app1Form,
      documents: app1Docs,
      verifiedProfileName: INITIAL_CITIZEN_PROFILE.fullName,
      verifiedProfileAddress: INITIAL_CITIZEN_PROFILE.address,
      existingApplications: [],
      evaluatedAt: '2026-11-18 10:15',
    }),
    timeline: [
      { key: 'submitted', label: 'Application Submitted', status: 'completed', timestamp: 'Nov 18, 10:14', actor: 'Maya Patel', note: 'Submitted with consent-verified civic profile.' },
      { key: 'identity_verified', label: 'Identity Verified', status: 'completed', timestamp: 'Nov 18, 10:14', actor: 'GovFlow Ai Vault', note: 'Reusable identity token authenticated.' },
      { key: 'documents_checked', label: 'Documents Checked', status: 'completed', timestamp: 'Nov 18, 10:15', actor: 'AI Verification Engine', note: '3 of 3 required records verified.' },
      { key: 'ai_validated', label: 'AI Validation Completed', status: 'completed', timestamp: 'Nov 18, 10:15', actor: 'AI Verification Engine', note: 'Completeness 100%. No anomalies detected.' },
      { key: 'officer_review', label: 'Officer Review', status: 'completed', timestamp: 'Nov 19, 14:28', actor: 'David Chen', note: 'Reviewed residency ledger match.' },
      { key: 'final_decision', label: 'Final Decision', status: 'completed', timestamp: 'Nov 19, 14:32', actor: 'David Chen', note: 'Approved. Digital certificate issued to vault.' },
    ],
    officerNotes: [
      {
        id: 'note-1',
        author: 'David Chen',
        timestamp: '2026-11-19 14:32',
        action: 'Approved',
        reason: 'Continuous 6-year municipal residency confirmed against utility registry and verified identity vault.',
      },
    ],
  });

  // 2. Officer Review - Driving Licence Renewal (Maya Patel)
  const app2Docs = [
    { id: 'd-201', name: 'National Civic Identity', category: 'Identity', uploadedAt: '2026-11-26', verified: true, source: 'Verified Vault' as const, checksum: 'sha256:9f3a...1c4' },
    { id: 'd-202', name: 'Proof of Residential Address', category: 'Address', uploadedAt: '2026-11-26', verified: true, source: 'Verified Vault' as const, checksum: 'sha256:4a8e...9b2' },
    { id: 'd-203', name: 'Vision Screening Certificate', category: 'Medical', uploadedAt: '2026-11-26', verified: true, source: 'Direct Upload' as const, checksum: 'sha256:5e9f...3a7' },
  ];
  const app2Form = {
    applicantFullName: 'Maya Patel',
    declaredAddress: INITIAL_CITIZEN_PROFILE.address,
    applicantAge: 32,
    purpose: 'Standard 5-year passenger vehicle licence renewal',
    consentToShareVerifiedId: true,
  };
  apps.push({
    id: 'GOV-2026-DRV-1042',
    serviceId: srvDriving.id,
    serviceName: srvDriving.name,
    category: srvDriving.category,
    departmentId: srvDriving.departmentId,
    departmentName: srvDriving.departmentName,
    citizenId: INITIAL_CITIZEN_PROFILE.id,
    citizenName: INITIAL_CITIZEN_PROFILE.fullName,
    maskedCivicId: '••••-••••-4821',
    submittedAt: '2026-11-26 15:20',
    updatedAt: '2026-11-27 09:05',
    status: 'Officer Review',
    estimatedCompletion: 'Dec 1, 2026',
    assignedOfficer: 'Hannah Lindqvist',
    priority: 'Priority',
    formData: app2Form,
    documents: app2Docs,
    aiReport: runAIVerification({
      applicationId: 'GOV-2026-DRV-1042',
      citizenId: INITIAL_CITIZEN_PROFILE.id,
      service: srvDriving,
      formData: app2Form,
      documents: app2Docs,
      verifiedProfileName: INITIAL_CITIZEN_PROFILE.fullName,
      verifiedProfileAddress: INITIAL_CITIZEN_PROFILE.address,
      existingApplications: apps,
      evaluatedAt: '2026-11-26 15:21',
    }),
    timeline: [
      { key: 'submitted', label: 'Application Submitted', status: 'completed', timestamp: 'Nov 26, 15:20', actor: 'Maya Patel', note: 'Submitted online with digital vision screening.' },
      { key: 'identity_verified', label: 'Identity Verified', status: 'completed', timestamp: 'Nov 26, 15:20', actor: 'GovFlow Ai Vault', note: 'Consent verified for Transport & Mobility.' },
      { key: 'documents_checked', label: 'Documents Checked', status: 'completed', timestamp: 'Nov 26, 15:21', actor: 'AI Verification Engine', note: 'All 3 mandatory documents validated.' },
      { key: 'ai_validated', label: 'AI Validation Completed', status: 'completed', timestamp: 'Nov 26, 15:21', actor: 'AI Verification Engine', note: 'Completeness 100%. Routed to officer queue.' },
      { key: 'officer_review', label: 'Officer Review', status: 'current', timestamp: 'Nov 27, 09:05', actor: 'Hannah Lindqvist', note: 'Assigned for final authorization sign-off.' },
      { key: 'final_decision', label: 'Final Decision', status: 'pending' },
    ],
    officerNotes: [],
  });

  // 3. Awaiting Documents - Small Business Operating Permit (Maya Patel)
  const app3Docs = [
    { id: 'd-301', name: 'National Civic Identity', category: 'Identity', uploadedAt: '2026-11-24', verified: true, source: 'Verified Vault' as const, checksum: 'sha256:9f3a...1c4' },
    { id: 'd-302', name: 'Tax Registration Number', category: 'Tax', uploadedAt: '2026-11-24', verified: true, source: 'Direct Upload' as const, checksum: 'sha256:1b4c...0d9' },
  ];
  const app3Form = {
    applicantFullName: 'Maya Patel',
    declaredAddress: INITIAL_CITIZEN_PROFILE.address,
    applicantAge: 32,
    purpose: 'Independent architecture consulting studio registration',
    consentToShareVerifiedId: true,
  };
  apps.push({
    id: 'GOV-2026-BUS-1039',
    serviceId: srvBusiness.id,
    serviceName: srvBusiness.name,
    category: srvBusiness.category,
    departmentId: srvBusiness.departmentId,
    departmentName: srvBusiness.departmentName,
    citizenId: INITIAL_CITIZEN_PROFILE.id,
    citizenName: INITIAL_CITIZEN_PROFILE.fullName,
    maskedCivicId: '••••-••••-4821',
    submittedAt: '2026-11-24 11:45',
    updatedAt: '2026-11-25 16:10',
    status: 'Awaiting Documents',
    estimatedCompletion: 'Pending document upload',
    assignedOfficer: 'Elena Rostova',
    priority: 'Attention Required',
    formData: app3Form,
    documents: app3Docs,
    aiReport: runAIVerification({
      applicationId: 'GOV-2026-BUS-1039',
      citizenId: INITIAL_CITIZEN_PROFILE.id,
      service: srvBusiness,
      formData: app3Form,
      documents: app3Docs,
      verifiedProfileName: INITIAL_CITIZEN_PROFILE.fullName,
      verifiedProfileAddress: INITIAL_CITIZEN_PROFILE.address,
      existingApplications: apps,
      evaluatedAt: '2026-11-24 11:46',
    }),
    timeline: [
      { key: 'submitted', label: 'Application Submitted', status: 'completed', timestamp: 'Nov 24, 11:45', actor: 'Maya Patel' },
      { key: 'identity_verified', label: 'Identity Verified', status: 'completed', timestamp: 'Nov 24, 11:45', actor: 'GovFlow Ai Vault' },
      { key: 'documents_checked', label: 'Documents Checked', status: 'attention', timestamp: 'Nov 24, 11:46', actor: 'AI Verification Engine', note: 'Missing Commercial Zoning Clearance.' },
      { key: 'ai_validated', label: 'AI Validation Completed', status: 'completed', timestamp: 'Nov 24, 11:46', actor: 'AI Verification Engine', note: 'Completeness 83%. Requested missing clearance.' },
      { key: 'officer_review', label: 'Officer Review', status: 'pending' },
      { key: 'final_decision', label: 'Final Decision', status: 'pending' },
    ],
    officerNotes: [
      {
        id: 'note-3',
        author: 'Elena Rostova',
        timestamp: '2026-11-25 16:10',
        action: 'Requested Documents',
        reason: 'Please upload Commercial Zoning Clearance or Home-Occupation Exemption form to proceed.',
      },
    ],
  });

  // 4. Rejected - Senior Citizen Pension (Maya Patel - ineligible age example)
  const app4Docs = [
    { id: 'd-401', name: 'National Civic Identity', category: 'Identity', uploadedAt: '2026-10-12', verified: true, source: 'Verified Vault' as const, checksum: 'sha256:9f3a...1c4' },
    { id: 'd-402', name: 'Proof of Residential Address', category: 'Address', uploadedAt: '2026-10-12', verified: true, source: 'Verified Vault' as const, checksum: 'sha256:4a8e...9b2' },
    { id: 'd-403', name: 'Bank Direct-Deposit Mandate', category: 'Banking', uploadedAt: '2026-10-12', verified: true, source: 'Direct Upload' as const, checksum: 'sha256:6d1f...7a8' },
  ];
  const app4Form = {
    applicantFullName: 'Maya Patel',
    declaredAddress: INITIAL_CITIZEN_PROFILE.address,
    annualIncome: 480000,
    applicantAge: 32,
    purpose: 'Submitted on behalf of dependent without guardian authorization',
    consentToShareVerifiedId: true,
  };
  apps.push({
    id: 'GOV-2026-PEN-0912',
    serviceId: srvPension.id,
    serviceName: srvPension.name,
    category: srvPension.category,
    departmentId: srvPension.departmentId,
    departmentName: srvPension.departmentName,
    citizenId: INITIAL_CITIZEN_PROFILE.id,
    citizenName: INITIAL_CITIZEN_PROFILE.fullName,
    maskedCivicId: '••••-••••-4821',
    submittedAt: '2026-10-12 08:30',
    updatedAt: '2026-10-14 13:05',
    status: 'Rejected',
    estimatedCompletion: 'Closed Oct 14, 2026',
    assignedOfficer: 'Arjun Deshmukh',
    priority: 'Standard',
    formData: app4Form,
    documents: app4Docs,
    aiReport: runAIVerification({
      applicationId: 'GOV-2026-PEN-0912',
      citizenId: INITIAL_CITIZEN_PROFILE.id,
      service: srvPension,
      formData: app4Form,
      documents: app4Docs,
      verifiedProfileName: INITIAL_CITIZEN_PROFILE.fullName,
      verifiedProfileAddress: INITIAL_CITIZEN_PROFILE.address,
      existingApplications: apps,
      evaluatedAt: '2026-10-12 08:31',
    }),
    timeline: [
      { key: 'submitted', label: 'Application Submitted', status: 'completed', timestamp: 'Oct 12, 08:30', actor: 'Maya Patel' },
      { key: 'identity_verified', label: 'Identity Verified', status: 'completed', timestamp: 'Oct 12, 08:30', actor: 'GovFlow Ai Vault' },
      { key: 'documents_checked', label: 'Documents Checked', status: 'completed', timestamp: 'Oct 12, 08:31', actor: 'AI Verification Engine' },
      { key: 'ai_validated', label: 'AI Validation Completed', status: 'attention', timestamp: 'Oct 12, 08:31', actor: 'AI Verification Engine', note: 'Flagged statutory age and income thresholds.' },
      { key: 'officer_review', label: 'Officer Review', status: 'completed', timestamp: 'Oct 14, 12:50', actor: 'Arjun Deshmukh' },
      { key: 'final_decision', label: 'Final Decision', status: 'attention', timestamp: 'Oct 14, 13:05', actor: 'Arjun Deshmukh', note: 'Rejected: Applicant profile does not meet age >= 60 rule. Reapply under dependent profile.' },
    ],
    officerNotes: [
      {
        id: 'note-4',
        author: 'Arjun Deshmukh',
        timestamp: '2026-10-14 13:05',
        action: 'Rejected',
        reason: 'Applicant account age (32) is below statutory senior threshold (60). Please submit using the senior beneficiary’s verified civic profile.',
      },
    ],
  });

  // 5. Officer Review - Income Certificate (Another citizen in Officer Queue)
  const app5Docs = [
    { id: 'd-501', name: 'National Civic Identity', category: 'Identity', uploadedAt: '2026-11-28', verified: true, source: 'Verified Vault' as const, checksum: 'sha256:8e2a...3f0' },
    { id: 'd-502', name: 'Proof of Residential Address', category: 'Address', uploadedAt: '2026-11-28', verified: true, source: 'Verified Vault' as const, checksum: 'sha256:5c4d...7e2' },
    { id: 'd-503', name: 'Annual Tax Return or Payroll Statement', category: 'Income', uploadedAt: '2026-11-28', verified: true, source: 'Verified Vault' as const, checksum: 'sha256:2f7b...1a6' },
  ];
  const app5Form = {
    applicantFullName: 'Liam O’Connor',
    declaredAddress: '892 Hawthorne Ave, Portland, OR 97214',
    annualIncome: 420000,
    applicantAge: 29,
    purpose: 'State vocational grant eligibility verification',
    consentToShareVerifiedId: true,
  };
  apps.push({
    id: 'GOV-2026-INC-1051',
    serviceId: srvIncome.id,
    serviceName: srvIncome.name,
    category: srvIncome.category,
    departmentId: srvIncome.departmentId,
    departmentName: srvIncome.departmentName,
    citizenId: 'cit-1002',
    citizenName: 'Liam O’Connor',
    maskedCivicId: '••••-••••-7310',
    submittedAt: '2026-11-28 09:12',
    updatedAt: '2026-11-28 09:14',
    status: 'Officer Review',
    estimatedCompletion: 'Nov 30, 2026',
    assignedOfficer: 'David Chen',
    priority: 'Priority',
    formData: app5Form,
    documents: app5Docs,
    aiReport: runAIVerification({
      applicationId: 'GOV-2026-INC-1051',
      citizenId: 'cit-1002',
      service: srvIncome,
      formData: app5Form,
      documents: app5Docs,
      verifiedProfileName: 'Liam O’Connor',
      verifiedProfileAddress: '892 Hawthorne Ave, Portland, OR 97214',
      existingApplications: apps,
      evaluatedAt: '2026-11-28 09:13',
    }),
    timeline: [
      { key: 'submitted', label: 'Application Submitted', status: 'completed', timestamp: 'Nov 28, 09:12', actor: 'Liam O’Connor' },
      { key: 'identity_verified', label: 'Identity Verified', status: 'completed', timestamp: 'Nov 28, 09:12', actor: 'GovFlow Ai Vault' },
      { key: 'documents_checked', label: 'Documents Checked', status: 'completed', timestamp: 'Nov 28, 09:13', actor: 'AI Verification Engine' },
      { key: 'ai_validated', label: 'AI Validation Completed', status: 'completed', timestamp: 'Nov 28, 09:13', actor: 'AI Verification Engine', note: 'Completeness 100%. Ready for approval.' },
      { key: 'officer_review', label: 'Officer Review', status: 'current', timestamp: 'Nov 28, 09:14', actor: 'David Chen' },
      { key: 'final_decision', label: 'Final Decision', status: 'pending' },
    ],
    officerNotes: [],
  });

  // 6. Under AI Review - Public Healthcare Coverage Card
  const app6Docs = [
    { id: 'd-601', name: 'National Civic Identity', category: 'Identity', uploadedAt: '2026-11-29', verified: true, source: 'Verified Vault' as const, checksum: 'sha256:3c9b...5d1' },
    { id: 'd-602', name: 'Proof of Residential Address', category: 'Address', uploadedAt: '2026-11-29', verified: true, source: 'Verified Vault' as const, checksum: 'sha256:0d2a...6c8' },
    { id: 'd-603', name: 'Annual Tax Return or Payroll Statement', category: 'Income', uploadedAt: '2026-11-29', verified: true, source: 'Direct Upload' as const, checksum: 'sha256:4f1e...9e3' },
  ];
  const app6Form = {
    applicantFullName: 'Sofia Alvarez',
    declaredAddress: '115 Alder Street, Portland, OR 97204',
    annualIncome: 460000,
    applicantAge: 36,
    purpose: 'Household primary healthcare enrolment',
    consentToShareVerifiedId: true,
  };
  apps.push({
    id: 'GOV-2026-HLT-1058',
    serviceId: srvHealthcare.id,
    serviceName: srvHealthcare.name,
    category: srvHealthcare.category,
    departmentId: srvHealthcare.departmentId,
    departmentName: srvHealthcare.departmentName,
    citizenId: 'cit-1003',
    citizenName: 'Sofia Alvarez',
    maskedCivicId: '••••-••••-2294',
    submittedAt: '2026-11-29 14:18',
    updatedAt: '2026-11-29 14:19',
    status: 'Under AI Review',
    estimatedCompletion: 'Dec 2, 2026',
    assignedOfficer: 'Dr. Clara Morales',
    priority: 'Standard',
    formData: app6Form,
    documents: app6Docs,
    aiReport: runAIVerification({
      applicationId: 'GOV-2026-HLT-1058',
      citizenId: 'cit-1003',
      service: srvHealthcare,
      formData: app6Form,
      documents: app6Docs,
      verifiedProfileName: 'Sofia Alvarez',
      verifiedProfileAddress: '115 Alder Street, Unit 2, Portland, OR 97204',
      existingApplications: apps,
      evaluatedAt: '2026-11-29 14:19',
    }),
    timeline: [
      { key: 'submitted', label: 'Application Submitted', status: 'completed', timestamp: 'Nov 29, 14:18', actor: 'Sofia Alvarez' },
      { key: 'identity_verified', label: 'Identity Verified', status: 'completed', timestamp: 'Nov 29, 14:18', actor: 'GovFlow Ai Vault' },
      { key: 'documents_checked', label: 'Documents Checked', status: 'completed', timestamp: 'Nov 29, 14:19', actor: 'AI Verification Engine' },
      { key: 'ai_validated', label: 'AI Validation Completed', status: 'current', timestamp: 'Nov 29, 14:19', actor: 'AI Verification Engine', note: 'Minor unit-number address variance flagged for review.' },
      { key: 'officer_review', label: 'Officer Review', status: 'pending' },
      { key: 'final_decision', label: 'Final Decision', status: 'pending' },
    ],
    officerNotes: [],
  });

  // 7. Submitted - Commercial Trade Licence
  const app7Docs = [
    { id: 'd-701', name: 'National Civic Identity', category: 'Identity', uploadedAt: '2026-11-29', verified: true, source: 'Verified Vault' as const, checksum: 'sha256:9b1c...4f2' },
    { id: 'd-702', name: 'Commercial Lease or Title Deed', category: 'Premises', uploadedAt: '2026-11-29', verified: true, source: 'Direct Upload' as const, checksum: 'sha256:8a2d...1c5' },
    { id: 'd-703', name: 'Fire & Safety Compliance Declaration', category: 'Safety', uploadedAt: '2026-11-29', verified: true, source: 'Direct Upload' as const, checksum: 'sha256:3e5f...2b7' },
  ];
  const app7Form = {
    applicantFullName: 'Kenji Takahashi',
    declaredAddress: '240 NW 11th Ave, Portland, OR 97209',
    applicantAge: 41,
    purpose: 'Neighborhood specialty bakery storefront renewal',
    consentToShareVerifiedId: true,
  };
  apps.push({
    id: 'GOV-2026-TRD-1063',
    serviceId: srvTrade.id,
    serviceName: srvTrade.name,
    category: srvTrade.category,
    departmentId: srvTrade.departmentId,
    departmentName: srvTrade.departmentName,
    citizenId: 'cit-1004',
    citizenName: 'Kenji Takahashi',
    maskedCivicId: '••••-••••-6105',
    submittedAt: '2026-11-29 18:45',
    updatedAt: '2026-11-29 18:46',
    status: 'Submitted',
    estimatedCompletion: 'Dec 4, 2026',
    assignedOfficer: 'Marcus Vance',
    priority: 'Standard',
    formData: app7Form,
    documents: app7Docs,
    aiReport: runAIVerification({
      applicationId: 'GOV-2026-TRD-1063',
      citizenId: 'cit-1004',
      service: srvTrade,
      formData: app7Form,
      documents: app7Docs,
      verifiedProfileName: 'Kenji Takahashi',
      verifiedProfileAddress: '240 NW 11th Ave, Portland, OR 97209',
      existingApplications: apps,
      evaluatedAt: '2026-11-29 18:46',
    }),
    timeline: [
      { key: 'submitted', label: 'Application Submitted', status: 'completed', timestamp: 'Nov 29, 18:45', actor: 'Kenji Takahashi' },
      { key: 'identity_verified', label: 'Identity Verified', status: 'current', timestamp: 'Nov 29, 18:46', actor: 'GovFlow Ai Vault' },
      { key: 'documents_checked', label: 'Documents Checked', status: 'pending' },
      { key: 'ai_validated', label: 'AI Validation Completed', status: 'pending' },
      { key: 'officer_review', label: 'Officer Review', status: 'pending' },
      { key: 'final_decision', label: 'Final Decision', status: 'pending' },
    ],
    officerNotes: [],
  });

  return apps;
}

export const INITIAL_APPLICATIONS: ApplicationRecord[] = buildInitialApplications();

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    type: 'officer_request',
    title: 'Action required: Commercial Zoning Clearance',
    message:
      'Officer Elena Rostova requested your Commercial Zoning Clearance document for Business Permit GOV-2026-BUS-1039.',
    timestamp: 'Nov 25, 16:12',
    read: false,
    applicationId: 'GOV-2026-BUS-1039',
    actionLabel: 'View Application',
    actionRoute: '/tracking/GOV-2026-BUS-1039',
  },
  {
    id: 'notif-2',
    type: 'update',
    title: 'AI validation completed for Driving Licence Renewal',
    message:
      'GOV-2026-DRV-1042 achieved a 100% completeness score and has been routed to Officer Hannah Lindqvist for final review.',
    timestamp: 'Nov 27, 09:06',
    read: false,
    applicationId: 'GOV-2026-DRV-1042',
    actionLabel: 'Track Progress',
    actionRoute: '/tracking/GOV-2026-DRV-1042',
  },
  {
    id: 'notif-3',
    type: 'approval',
    title: 'Residence & Domicile Certificate approved',
    message:
      'Your Residence Certificate (GOV-2026-RES-1018) was approved by Revenue & Civil Registry and added to your encrypted vault.',
    timestamp: 'Nov 19, 14:35',
    read: true,
    applicationId: 'GOV-2026-RES-1018',
    actionLabel: 'Open Vault',
    actionRoute: '/identity',
  },
  {
    id: 'notif-4',
    type: 'document_reminder',
    title: 'Vision Screening Certificate verification pending',
    message:
      'Your recently uploaded Vision Screening Certificate is awaiting digital issuer confirmation (usually under 24 hours).',
    timestamp: 'Nov 24, 18:00',
    read: true,
    actionLabel: 'Check Identity Hub',
    actionRoute: '/identity',
  },
  {
    id: 'notif-5',
    type: 'rejection',
    title: 'Decision explanation for Senior Pension Enrolment',
    message:
      'GOV-2026-PEN-0912 was declined because the applicant account did not meet the age 60+ eligibility requirement. View officer guidance.',
    timestamp: 'Oct 14, 13:08',
    read: true,
    applicationId: 'GOV-2026-PEN-0912',
    actionLabel: 'Read Explanation',
    actionRoute: '/tracking/GOV-2026-PEN-0912',
  },
];

export const INITIAL_NOTIFICATION_PREFS: NotificationPreferences = {
  emailUpdates: true,
  smsUrgentAlerts: true,
  documentReminders: true,
  securityAuditAlerts: true,
};

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-1',
    timestamp: '2026-11-29 19:12',
    actor: 'Maya Patel (Citizen)',
    action: 'MFA Session Authenticated',
    resource: 'Web Portal · Passkey',
    ipMasked: '192.168.•••.41',
  },
  {
    id: 'aud-2',
    timestamp: '2026-11-26 15:20',
    actor: 'Transport & Mobility',
    action: 'Consent-Verified Identity Read',
    resource: 'GOV-2026-DRV-1042',
    ipMasked: '10.42.•••.18',
  },
  {
    id: 'aud-3',
    timestamp: '2026-11-22 11:04',
    actor: 'Maya Patel (Citizen)',
    action: 'Granted Departmental Sharing Consent',
    resource: 'Transport & Mobility',
    ipMasked: '192.168.•••.41',
  },
  {
    id: 'aud-4',
    timestamp: '2026-11-19 14:32',
    actor: 'David Chen (Officer)',
    action: 'Recorded Final Approval Decision',
    resource: 'GOV-2026-RES-1018',
    ipMasked: '10.18.•••.09',
  },
];

export const PROCESSING_TRENDS_DATA = [
  { month: 'Jun', received: 840, processed: 790, avgDays: 4.8 },
  { month: 'Jul', received: 920, processed: 895, avgDays: 4.1 },
  { month: 'Aug', received: 1080, processed: 1045, avgDays: 3.4 },
  { month: 'Sep', received: 1190, processed: 1168, avgDays: 2.8 },
  { month: 'Oct', received: 1310, processed: 1290, avgDays: 2.3 },
  { month: 'Nov', received: 1465, processed: 1422, avgDays: 1.9 },
];

export const LANDING_DEMO_METRICS = [
  { label: 'Applications Processed', value: '142,840', context: 'Demo municipal ledger · Last 12 months' },
  { label: 'Digital Services Live', value: '48', context: 'Across 6 interoperable departments' },
  { label: 'Processing Time Saved', value: '74%', context: 'Average reduction from 8.4 to 2.1 days' },
  { label: 'AI Pre-Check Accuracy', value: '99.4%', context: 'Verified against human officer decisions' },
];

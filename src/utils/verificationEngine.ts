import type {
  AIVerificationFinding,
  AIVerificationReport,
  ApplicationFormData,
  ApplicationRecord,
  AssistantLanguage,
  GovernmentService,
  ServiceCategory,
  SubmittedDocument,
  ThemeMode,
} from '../types/civic';

export function resolveEffectiveTheme(
  preference: ThemeMode,
  systemPrefersDark: boolean
): 'light' | 'dark' {
  if (preference === 'dark') return 'dark';
  if (preference === 'light') return 'light';
  return systemPrefersDark ? 'dark' : 'light';
}

export function maskIdentifier(identifier: string, revealed: boolean): string {
  const clean = identifier.trim();
  if (revealed) return clean;
  if (clean.length <= 4) return '••••';
  const lastFour = clean.slice(-4);
  return `••••-••••-${lastFour}`;
}

export interface ServiceFilterOptions {
  query: string;
  category: ServiceCategory | 'All';
  sortBy: 'popular' | 'fastest' | 'lowest-fee' | 'alphabetical';
}

export function filterAndSortServices(
  services: GovernmentService[],
  options: ServiceFilterOptions
): GovernmentService[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  const filtered = services.filter((service) => {
    const matchesCategory =
      options.category === 'All' || service.category === options.category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      service.name,
      service.category,
      service.departmentName,
      service.shortDescription,
      ...service.eligibility,
      ...service.requiredDocuments,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  return [...filtered].sort((a, b) => {
    switch (options.sortBy) {
      case 'fastest':
        return a.estimatedProcessingDays - b.estimatedProcessingDays;
      case 'lowest-fee':
        return a.feeAmount - b.feeAmount;
      case 'alphabetical':
        return a.name.localeCompare(b.name);
      case 'popular':
      default:
        return b.popularityScore - a.popularityScore;
    }
  });
}

export interface VerificationInput {
  applicationId: string;
  citizenId: string;
  service: GovernmentService;
  formData: ApplicationFormData;
  documents: SubmittedDocument[];
  verifiedProfileName: string;
  verifiedProfileAddress: string;
  existingApplications: ApplicationRecord[];
  evaluatedAt?: string;
}

export function runAIVerification(input: VerificationInput): AIVerificationReport {
  const {
    applicationId,
    citizenId,
    service,
    formData,
    documents,
    verifiedProfileName,
    verifiedProfileAddress,
    existingApplications,
    evaluatedAt = '2026-11-29 21:05',
  } = input;

  const findings: AIVerificationFinding[] = [];

  // 1. Missing document detection
  const uploadedNamesLower = documents.map((d) => d.name.toLowerCase());
  const missingDocuments = service.requiredDocuments.filter((reqDoc) => {
    const reqLower = reqDoc.toLowerCase();
    return !uploadedNamesLower.some(
      (uploaded) => uploaded.includes(reqLower) || reqLower.includes(uploaded)
    );
  });

  if (missingDocuments.length === 0) {
    findings.push({
      id: 'doc-complete',
      type: 'pass',
      category: 'Documents',
      title: 'All required documents supplied',
      detail: `Verified ${documents.length} of ${service.requiredDocuments.length} mandatory records against schema rules.`,
    });
  } else {
    findings.push({
      id: 'doc-missing',
      type: 'error',
      category: 'Documents',
      title: `${missingDocuments.length} required document${missingDocuments.length > 1 ? 's' : ''} missing`,
      detail: `Missing: ${missingDocuments.join(', ')}.`,
    });
  }

  // 2. Duplicate application detection
  const duplicateApp = existingApplications.find(
    (app) =>
      app.id !== applicationId &&
      app.citizenId === citizenId &&
      app.serviceId === service.id &&
      app.status !== 'Rejected' &&
      app.status !== 'Approved'
  );

  const duplicateDetected = Boolean(duplicateApp);
  if (duplicateDetected && duplicateApp) {
    findings.push({
      id: 'dup-detected',
      type: 'warning',
      category: 'Duplicate',
      title: 'Potential duplicate active application',
      detail: `Active application ${duplicateApp.id} for ${service.name} is already in "${duplicateApp.status}" state.`,
    });
  } else {
    findings.push({
      id: 'dup-clear',
      type: 'pass',
      category: 'Duplicate',
      title: 'No duplicate filings detected',
      detail: 'Cross-checked citizen ledger and active departmental queues.',
    });
  }

  // 3. Eligibility rule validation
  let eligibilityPassed = true;
  const eligibilityFailures: string[] = [];

  if (
    typeof service.requiresIncomeLimit === 'number' &&
    typeof formData.annualIncome === 'number' &&
    formData.annualIncome > service.requiresIncomeLimit
  ) {
    eligibilityPassed = false;
    eligibilityFailures.push(
      `Declared annual income (₹${formData.annualIncome.toLocaleString('en-IN')}) exceeds program ceiling (₹${service.requiresIncomeLimit.toLocaleString('en-IN')}).`
    );
  }

  if (
    typeof service.requiresMinAge === 'number' &&
    typeof formData.applicantAge === 'number' &&
    formData.applicantAge < service.requiresMinAge
  ) {
    eligibilityPassed = false;
    eligibilityFailures.push(
      `Applicant age (${formData.applicantAge}) is below minimum threshold (${service.requiresMinAge}).`
    );
  }

  if (
    typeof service.requiresResidencyYears === 'number' &&
    typeof formData.residencyYears === 'number' &&
    formData.residencyYears < service.requiresResidencyYears
  ) {
    eligibilityPassed = false;
    eligibilityFailures.push(
      `Residency duration (${formData.residencyYears} yr) is below minimum (${service.requiresResidencyYears} yrs).`
    );
  }

  if (eligibilityPassed) {
    findings.push({
      id: 'elig-pass',
      type: 'pass',
      category: 'Eligibility',
      title: 'Statutory eligibility criteria met',
      detail: `All department policy rules for ${service.name} satisfied.`,
    });
  } else {
    findings.push({
      id: 'elig-fail',
      type: 'error',
      category: 'Eligibility',
      title: 'Eligibility rule exception flagged',
      detail: eligibilityFailures.join(' '),
    });
  }

  // 4. Consistency detection against verified identity
  const inconsistencies: string[] = [];
  if (
    formData.applicantFullName.trim().toLowerCase() !==
    verifiedProfileName.trim().toLowerCase()
  ) {
    inconsistencies.push(
      `Applicant name "${formData.applicantFullName}" differs from verified identity record "${verifiedProfileName}".`
    );
  }
  if (
    formData.declaredAddress.trim().toLowerCase() !==
    verifiedProfileAddress.trim().toLowerCase()
  ) {
    inconsistencies.push(
      'Declared residential address does not match verified address vault entry.'
    );
  }
  if (!formData.consentToShareVerifiedId) {
    inconsistencies.push(
      'Explicit consent for departmental identity reuse was not confirmed.'
    );
  }

  if (inconsistencies.length === 0) {
    findings.push({
      id: 'consist-pass',
      type: 'pass',
      category: 'Consistency',
      title: 'Identity and form fields consistent',
      detail: 'Submitted name, address, and explicit consent match the verified profile.',
    });
  } else {
    findings.push({
      id: 'consist-warn',
      type: 'warning',
      category: 'Consistency',
      title: `${inconsistencies.length} data inconsistenc${inconsistencies.length > 1 ? 'ies' : 'y'} found`,
      detail: inconsistencies.join(' '),
    });
  }

  // 5. Completeness score calculation (0 - 100)
  const totalReqDocs = Math.max(service.requiredDocuments.length, 1);
  const suppliedDocsCount = totalReqDocs - missingDocuments.length;
  const docScore = Math.round((suppliedDocsCount / totalReqDocs) * 50);
  const eligibilityScore = eligibilityPassed ? 25 : 5;
  const consistencyScore = Math.max(0, 15 - inconsistencies.length * 6);
  const duplicateScore = duplicateDetected ? 0 : 10;

  const completenessScore = Math.min(
    100,
    Math.max(0, docScore + eligibilityScore + consistencyScore + duplicateScore)
  );

  let recommendedAction: AIVerificationReport['recommendedAction'] =
    'Ready for Officer Approval';
  if (missingDocuments.length > 0) {
    recommendedAction = 'Request Missing Documents';
  } else if (!eligibilityPassed || duplicateDetected || inconsistencies.length > 0) {
    recommendedAction = 'Flag for Manual Audit';
  }

  const summary =
    recommendedAction === 'Ready for Officer Approval'
      ? `Completeness ${completenessScore}%. All mandatory documents, identity checks, and statutory rules passed pre-validation. Ready for authorized human officer review and final decision.`
      : recommendedAction === 'Request Missing Documents'
        ? `Completeness ${completenessScore}%. ${missingDocuments.length} required document(s) missing (${missingDocuments.join(', ')}). Recommend issuing a document request before officer adjudication.`
        : `Completeness ${completenessScore}%. Automated rule check detected exceptions requiring authorized officer review prior to final determination.`;

  return {
    completenessScore,
    missingDocuments,
    duplicateDetected,
    duplicateRefId: duplicateApp?.id,
    eligibilityPassed,
    inconsistencies,
    findings,
    summary,
    recommendedAction,
    requiresHumanDecision: true,
    evaluatedAt,
  };
}

export interface AssistantReplyPayload {
  text: string;
  suggestedServiceId?: string;
  eligibilityChecklist?: string[];
  requiredDocuments?: string[];
  canStartGuidedApply?: boolean;
  quickReplies?: string[];
}

const LANGUAGE_GREETINGS: Record<
  AssistantLanguage,
  {
    eligibilityHeading: string;
    docsHeading: string;
    applyPrompt: string;
    statusNotFound: string;
    fallback: string;
  }
> = {
  en: {
    eligibilityHeading: 'Eligibility requirements',
    docsHeading: 'Required documents',
    applyPrompt:
      'You can start the guided application right below—your verified identity can be reused with your explicit consent.',
    statusNotFound:
      'I could not find an application matching that reference ID. Please double-check the format (e.g., GOV-2026-INC-1042) or view all active filings in Application Tracking.',
    fallback:
      'I can help you check eligibility, prepare document checklists, track an application reference number, or submit a guided application for certificates, licences, permits, and welfare schemes. Which service do you need today?',
  },
  es: {
    eligibilityHeading: 'Requisitos de elegibilidad',
    docsHeading: 'Documentos requeridos',
    applyPrompt:
      'Puede iniciar la solicitud guiada a continuación reutilizando su identidad verificada con su consentimiento explícito.',
    statusNotFound:
      'No encontré ninguna solicitud con ese número de referencia. Verifique el formato (por ejemplo, GOV-2026-INC-1042).',
    fallback:
      'Puedo ayudarle a verificar requisitos, preparar listas de documentos, consultar el estado de una solicitud o iniciar un trámite guiado. ¿Qué servicio gubernamental busca hoy?',
  },
  fr: {
    eligibilityHeading: "Conditions d'éligibilité",
    docsHeading: 'Documents requis',
    applyPrompt:
      'Vous pouvez démarrer la demande guidée ci-dessous en réutilisant votre identité vérifiée avec votre consentement explicite.',
    statusNotFound:
      'Aucune demande ne correspond à ce numéro de référence. Vérifiez le format (ex. GOV-2026-INC-1042).',
    fallback:
      "Je peux vérifier votre éligibilité, dresser la liste des pièces justificatives, suivre un dossier ou vous guider pour déposer une demande. Quel service public souhaitez-vous utiliser ?",
  },
  hi: {
    eligibilityHeading: 'पात्रता मानदंड',
    docsHeading: 'आवश्यक दस्तावेज़',
    applyPrompt:
      'आप नीचे मार्गदर्शित आवेदन शुरू कर सकते हैं—आपकी स्पष्ट सहमति से आपकी सत्यापित पहचान का उपयोग किया जा सकता है।',
    statusNotFound:
      'इस संदर्भ संख्या से कोई आवेदन नहीं मिला। कृपया प्रारूप जांचें (उदा. GOV-2026-INC-1042)।',
    fallback:
      'मैं पात्रता जांचने, आवश्यक दस्तावेज़ सूची बनाने, आवेदन की स्थिति देखने या आय प्रमाण पत्र, लाइसेंस और योजनाओं के लिए आवेदन करने में मदद कर सकता हूँ। आप किस सेवा के लिए आवेदन करना चाहते हैं?',
  },
};

export function generateAssistantResponse(
  rawMessage: string,
  language: AssistantLanguage,
  services: GovernmentService[],
  applications: ApplicationRecord[]
): AssistantReplyPayload {
  const msg = rawMessage.trim();
  const lower = msg.toLowerCase();
  const copy = LANGUAGE_GREETINGS[language];

  // Check if user asks about an application ID
  const refMatch = msg.match(/GOV-\d{4}-[A-Z]{3}-\d{4}/i);
  if (refMatch || lower.includes('status') || lower.includes('track') || lower.includes('estado') || lower.includes('स्थिति')) {
    if (refMatch) {
      const targetId = refMatch[0].toUpperCase();
      const found = applications.find((a) => a.id.toUpperCase() === targetId);
      if (found) {
        return {
          text: `Application ${found.id} (${found.serviceName}) is currently "${found.status}". Department: ${found.departmentName}. AI pre-validation score: ${found.aiReport.completenessScore}%. Estimated completion: ${found.estimatedCompletion}.`,
          quickReplies: ['Apply for an income certificate', 'Check document requirements for trade licence'],
        };
      }
      return {
        text: copy.statusNotFound,
        quickReplies: applications.slice(0, 2).map((a) => `Check status of ${a.id}`),
      };
    }

    if (applications.length > 0) {
      const latest = applications[0];
      return {
        text: `You currently have ${applications.length} applications on record. Your most recent filing is ${latest.id} (${latest.serviceName}), currently "${latest.status}" with ${latest.departmentName}. Ask about any reference ID for detailed stage notes.`,
        quickReplies: applications.slice(0, 2).map((a) => `Check status of ${a.id}`),
      };
    }
  }

  // Match service by keywords
  const keywordMap: { serviceId: string; keywords: string[] }[] = [
    { serviceId: 'srv-income', keywords: ['income', 'ingresos', 'revenu', 'आय', 'salary'] },
    { serviceId: 'srv-birth', keywords: ['birth', 'death', 'nacimiento', 'naissance', 'जन्म'] },
    { serviceId: 'srv-caste', keywords: ['caste', 'community', 'जाति'] },
    { serviceId: 'srv-residence', keywords: ['residence', 'domicile', 'address proof', 'निवास'] },
    { serviceId: 'srv-business', keywords: ['business', 'startup', 'company', 'negocio', 'entreprise'] },
    { serviceId: 'srv-trade', keywords: ['trade', 'shop', 'commercial', 'comercio'] },
    { serviceId: 'srv-building', keywords: ['building', 'construction', 'renovation', 'plan'] },
    { serviceId: 'srv-driving', keywords: ['driving', 'driver', 'vehicle', 'licencia', 'permis', 'ड्राइविंग'] },
    { serviceId: 'srv-pension', keywords: ['pension', 'senior', 'retire', 'पेंशन'] },
    { serviceId: 'srv-healthcare', keywords: ['health', 'medical', 'hospital', 'salud', 'santé', 'स्वास्थ्य'] },
    { serviceId: 'srv-scholarship', keywords: ['scholarship', 'education', 'student', 'tuition', 'beca', 'छात्रवृत्ति'] },
    { serviceId: 'srv-land', keywords: ['land', 'property', 'deed', 'registry', 'title'] },
  ];

  let matchedService: GovernmentService | undefined;
  for (const entry of keywordMap) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      matchedService = services.find((s) => s.id === entry.serviceId);
      if (matchedService) break;
    }
  }

  if (!matchedService) {
    matchedService = services.find(
      (s) =>
        lower.includes(s.name.toLowerCase()) ||
        lower.includes(s.category.toLowerCase())
    );
  }

  if (matchedService) {
    return {
      text: `${matchedService.name} (${matchedService.departmentName}) — Estimated processing time: ${matchedService.estimatedProcessingLabel}, Fee: ${matchedService.feeLabel}. ${copy.applyPrompt}`,
      suggestedServiceId: matchedService.id,
      eligibilityChecklist: matchedService.eligibility,
      requiredDocuments: matchedService.requiredDocuments,
      canStartGuidedApply: true,
      quickReplies: [
        'How long does officer approval take?',
        'Check my application status',
        'What other certificates are available?',
      ],
    };
  }

  // General FAQ responses
  if (lower.includes('how long') || lower.includes('time') || lower.includes('fast')) {
    return {
      text: 'Most digital certificates are pre-validated by AI within seconds and reviewed by an authorized departmental officer within 1 to 3 business days, reducing traditional manual review time by over 70%.',
      quickReplies: ['I want to apply for an income certificate', 'Check my application status'],
    };
  }

  if (lower.includes('privacy') || lower.includes('safe') || lower.includes('consent') || lower.includes('security')) {
    return {
      text: 'GovFlow Ai uses end-to-end encrypted document storage, masked identifiers, and explicit consent-based sharing. Verifying your identity never automatically shares your data with other departments—you approve each departmental access grant individually.',
      quickReplies: ['I want to apply for an income certificate', 'Apply for a residence certificate'],
    };
  }

  return {
    text: copy.fallback,
    quickReplies: [
      'I want to apply for an income certificate',
      'Apply for a driving licence renewal',
      'Check my application status',
      'Apply for a business permit',
    ],
  };
}

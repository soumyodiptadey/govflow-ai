export interface IndianGovPortal {
  id: string;
  name: string;
  shortName: string;
  ministry: string;
  url: string;
  description: string;
  documentsCovered: string[];
  category:
    | 'Identity & KYC'
    | 'Civil & Residence'
    | 'Tax & Business'
    | 'Transport'
    | 'Health & Welfare'
    | 'Education'
    | 'Land & Urban';
}

export const INDIAN_GOV_PORTALS: IndianGovPortal[] = [
  {
    id: 'portal-digilocker',
    name: 'DigiLocker (MeitY)',
    shortName: 'DigiLocker',
    ministry: 'Ministry of Electronics & IT',
    url: 'https://www.digilocker.gov.in/',
    description: 'National digital document wallet for Aadhaar, PAN, Driving Licence, and academic certificates.',
    documentsCovered: [
      'National Civic Identity',
      'Proof of Residential Address',
      'Parental Civil Registry Extract',
      'Academic Enrolment Verification',
      'Annual Tax Return or Payroll Statement',
    ],
    category: 'Identity & KYC',
  },
  {
    id: 'portal-myaadhaar',
    name: 'UIDAI myAadhaar Portal',
    shortName: 'myAadhaar (UIDAI)',
    ministry: 'Unique Identification Authority of India',
    url: 'https://myaadhaar.uidai.gov.in/',
    description: 'Download e-Aadhaar, verify Aadhaar status, and update residential address online.',
    documentsCovered: ['National Civic Identity', 'Proof of Residential Address'],
    category: 'Identity & KYC',
  },
  {
    id: 'portal-meripehchaan',
    name: 'MeriPehchaan (National SSO)',
    shortName: 'MeriPehchaan',
    ministry: 'National e-Governance Division',
    url: 'https://meripehchaan.gov.in/',
    description: 'Unified National Single Sign-On gateway connecting central and state citizen services.',
    documentsCovered: ['National Civic Identity'],
    category: 'Identity & KYC',
  },
  {
    id: 'portal-incometax',
    name: 'Income Tax e-Filing Portal',
    shortName: 'Income Tax India',
    ministry: 'Central Board of Direct Taxes (CBDT)',
    url: 'https://www.incometax.gov.in/iec/foportal/',
    description: 'Access ITR acknowledgements, Form 26AS, AIS, and PAN verification records.',
    documentsCovered: ['Annual Tax Return or Payroll Statement', 'Tax Registration Number'],
    category: 'Tax & Business',
  },
  {
    id: 'portal-crs',
    name: 'Civil Registration System (CRS)',
    shortName: 'CRS Birth & Death',
    ministry: 'Office of the Registrar General & Census Commissioner',
    url: 'https://dc.crsorgi.gov.in/',
    description: 'Official national portal for Birth & Death registration certificates and vital record verification.',
    documentsCovered: ['Hospital Discharge or Vital Record Reference'],
    category: 'Civil & Residence',
  },
  {
    id: 'portal-edistrict',
    name: 'National Government Services & e-District',
    shortName: 'India.gov Services',
    ministry: 'National Informatics Centre (NIC)',
    url: 'https://services.india.gov.in/',
    description: 'Central directory for state e-District Income, Caste, and Domicile/Residence certificates.',
    documentsCovered: [
      'Parental Civil Registry Extract',
      'Proof of Residential Address',
      'Municipal Utility Bill or Lease Agreement',
    ],
    category: 'Civil & Residence',
  },
  {
    id: 'portal-umang',
    name: 'UMANG Unified Mobile & Web Platform',
    shortName: 'UMANG',
    ministry: 'Ministry of Electronics & IT',
    url: 'https://web.umang.gov.in/',
    description: 'Single platform for EPFO, e-District certificates, utility bills, pension, and citizen services.',
    documentsCovered: [
      'Municipal Utility Bill or Lease Agreement',
      'Fire & Safety Compliance Declaration',
      'Bank Direct-Deposit Mandate',
    ],
    category: 'Civil & Residence',
  },
  {
    id: 'portal-udyam',
    name: 'Udyam Registration & GST Portal',
    shortName: 'Udyam / GST',
    ministry: 'Ministry of MSME & GST Council',
    url: 'https://udyamregistration.gov.in/',
    description: 'MSME Udyam registration and business tax compliance for sole proprietors and enterprises.',
    documentsCovered: ['Tax Registration Number', 'Commercial Zoning Clearance'],
    category: 'Tax & Business',
  },
  {
    id: 'portal-nsws',
    name: 'National Single Window System (NSWS)',
    shortName: 'NSWS India',
    ministry: 'Department for Promotion of Industry & Internal Trade',
    url: 'https://www.nsws.gov.in/',
    description: 'Centralized trade licences, factory/fire NOC clearances, and commercial approvals.',
    documentsCovered: [
      'Commercial Zoning Clearance',
      'Commercial Lease or Title Deed',
      'Fire & Safety Compliance Declaration',
      'Architectural Blueprint PDF',
    ],
    category: 'Tax & Business',
  },
  {
    id: 'portal-parivahan',
    name: 'Parivahan Sewa (Sarathi & Vahan)',
    shortName: 'Parivahan Sewa',
    ministry: 'Ministry of Road Transport & Highways',
    url: 'https://parivahan.gov.in/',
    description: 'Official Driving Licence renewal, learner licence, medical/vision Form 1A, and RC services.',
    documentsCovered: ['Vision Screening Certificate'],
    category: 'Transport',
  },
  {
    id: 'portal-nsap',
    name: 'National Social Assistance Programme (NSAP)',
    shortName: 'NSAP Pension',
    ministry: 'Ministry of Rural Development',
    url: 'https://nsap.nic.in/',
    description: 'Senior citizen, widow, and disability pension beneficiary tracking and DBT mandates.',
    documentsCovered: ['Bank Direct-Deposit Mandate'],
    category: 'Health & Welfare',
  },
  {
    id: 'portal-abha',
    name: 'Ayushman Bharat Digital Mission (ABHA / PM-JAY)',
    shortName: 'ABHA / PM-JAY',
    ministry: 'National Health Authority (NHA)',
    url: 'https://abha.abdm.gov.in/',
    description: 'Create ABHA Health ID and verify PM-JAY Ayushman healthcare coverage eligibility.',
    documentsCovered: ['National Civic Identity', 'Annual Tax Return or Payroll Statement'],
    category: 'Health & Welfare',
  },
  {
    id: 'portal-nsp',
    name: 'National Scholarship Portal (NSP)',
    shortName: 'NSP Scholarships',
    ministry: 'Ministry of Electronics & IT / Education',
    url: 'https://scholarships.gov.in/',
    description: 'Central & state merit and need-based student scholarships with institute verification.',
    documentsCovered: ['Academic Enrolment Verification'],
    category: 'Education',
  },
  {
    id: 'portal-dilrmp',
    name: 'DILRMP Land & Property Records',
    shortName: 'DILRMP Land Records',
    ministry: 'Department of Land Resources (DoLR)',
    url: 'https://dilrmp.gov.in/',
    description: 'Digitized Record of Rights (RoR), parcel maps, Bhulekh extracts, and property encumbrance checks.',
    documentsCovered: ['Land Title & Parcel Survey', 'Municipal Parcel Number Reference'],
    category: 'Land & Urban',
  },
];

export const DOCUMENT_PORTAL_MAP: Record<string, { portalName: string; url: string }> = {
  'National Civic Identity': {
    portalName: 'UIDAI myAadhaar / DigiLocker',
    url: 'https://myaadhaar.uidai.gov.in/',
  },
  'Proof of Residential Address': {
    portalName: 'UIDAI myAadhaar / Voters Portal',
    url: 'https://myaadhaar.uidai.gov.in/',
  },
  'Annual Tax Return or Payroll Statement': {
    portalName: 'Income Tax e-Filing',
    url: 'https://www.incometax.gov.in/iec/foportal/',
  },
  'Hospital Discharge or Vital Record Reference': {
    portalName: 'CRS Birth & Death',
    url: 'https://dc.crsorgi.gov.in/',
  },
  'Parental Civil Registry Extract': {
    portalName: 'India.gov Services / DigiLocker',
    url: 'https://services.india.gov.in/',
  },
  'Municipal Utility Bill or Lease Agreement': {
    portalName: 'UMANG e-District',
    url: 'https://web.umang.gov.in/',
  },
  'Commercial Zoning Clearance': {
    portalName: 'NSWS Single Window',
    url: 'https://www.nsws.gov.in/',
  },
  'Tax Registration Number': {
    portalName: 'GST Portal / Udyam',
    url: 'https://www.gst.gov.in/',
  },
  'Commercial Lease or Title Deed': {
    portalName: 'MCA / NSWS India',
    url: 'https://www.nsws.gov.in/',
  },
  'Fire & Safety Compliance Declaration': {
    portalName: 'NSWS Fire Clearance',
    url: 'https://www.nsws.gov.in/',
  },
  'Land Title & Parcel Survey': {
    portalName: 'DILRMP Land Records',
    url: 'https://dilrmp.gov.in/',
  },
  'Architectural Blueprint PDF': {
    portalName: 'MoHUA Urban Portal',
    url: 'https://mohua.gov.in/',
  },
  'Vision Screening Certificate': {
    portalName: 'Parivahan Sewa',
    url: 'https://parivahan.gov.in/',
  },
  'Bank Direct-Deposit Mandate': {
    portalName: 'DBT Bharat / NSAP',
    url: 'https://dbtbharat.gov.in/',
  },
  'Academic Enrolment Verification': {
    portalName: 'National Scholarship Portal',
    url: 'https://scholarships.gov.in/',
  },
  'Municipal Parcel Number Reference': {
    portalName: 'DILRMP / NGDRS',
    url: 'https://dilrmp.gov.in/',
  },
};

export const SERVICE_PORTAL_MAP: Record<string, { portalName: string; url: string }> = {
  'srv-income': { portalName: 'e-District / India.gov', url: 'https://services.india.gov.in/' },
  'srv-birth': { portalName: 'CRS Birth & Death', url: 'https://dc.crsorgi.gov.in/' },
  'srv-caste': { portalName: 'India.gov / UMANG', url: 'https://web.umang.gov.in/' },
  'srv-residence': { portalName: 'e-District Domicile', url: 'https://services.india.gov.in/' },
  'srv-business': { portalName: 'Udyam Registration', url: 'https://udyamregistration.gov.in/' },
  'srv-trade': { portalName: 'NSWS Trade Licence', url: 'https://www.nsws.gov.in/' },
  'srv-building': { portalName: 'MoHUA Urban OBPAS', url: 'https://mohua.gov.in/' },
  'srv-driving': { portalName: 'Parivahan Sewa', url: 'https://parivahan.gov.in/' },
  'srv-pension': { portalName: 'NSAP Pension Portal', url: 'https://nsap.nic.in/' },
  'srv-healthcare': { portalName: 'ABHA / PM-JAY', url: 'https://abha.abdm.gov.in/' },
  'srv-scholarship': { portalName: 'National Scholarship Portal', url: 'https://scholarships.gov.in/' },
  'srv-land': { portalName: 'DILRMP Land Records', url: 'https://dilrmp.gov.in/' },
};

export function getPortalsForDocuments(requiredDocuments: string[]): IndianGovPortal[] {
  const docSet = new Set(requiredDocuments);
  return INDIAN_GOV_PORTALS.filter((portal) =>
    portal.documentsCovered.some((doc) => docSet.has(doc))
  );
}

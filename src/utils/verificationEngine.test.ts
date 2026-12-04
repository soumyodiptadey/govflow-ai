import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterAndSortServices,
  generateAssistantResponse,
  maskIdentifier,
  resolveEffectiveTheme,
  runAIVerification,
} from './verificationEngine';
import { createSupportTicketRef, generateWapaSupportResponse } from './wapaSupport';
import {
  GOVERNMENT_SERVICES,
  INITIAL_APPLICATIONS,
  INITIAL_CITIZEN_PROFILE,
} from '../data/mockData';

test('resolveEffectiveTheme defaults light, honors dark, and follows system preference', () => {
  assert.equal(resolveEffectiveTheme('light', true), 'light');
  assert.equal(resolveEffectiveTheme('dark', false), 'dark');
  assert.equal(resolveEffectiveTheme('system', true), 'dark');
  assert.equal(resolveEffectiveTheme('system', false), 'light');
});

test('maskIdentifier protects identifiers until explicitly revealed', () => {
  assert.equal(maskIdentifier('CIV-9042-7718-4821', false), '••••-••••-4821');
  assert.equal(maskIdentifier('CIV-9042-7718-4821', true), 'CIV-9042-7718-4821');
});

test('filterAndSortServices filters by query/category and sorts by processing speed and fee', () => {
  const incomeResults = filterAndSortServices(GOVERNMENT_SERVICES, {
    query: 'income',
    category: 'All',
    sortBy: 'popular',
  });
  assert.ok(incomeResults.some((s) => s.id === 'srv-income'));

  const fastest = filterAndSortServices(GOVERNMENT_SERVICES, {
    query: '',
    category: 'All',
    sortBy: 'fastest',
  });
  assert.ok(fastest[0].estimatedProcessingDays <= fastest[fastest.length - 1].estimatedProcessingDays);

  const lowestFee = filterAndSortServices(GOVERNMENT_SERVICES, {
    query: '',
    category: 'All',
    sortBy: 'lowest-fee',
  });
  assert.equal(lowestFee[0].feeAmount, 0);
});

test('runAIVerification scores complete valid applications at 100 and requires human decision', () => {
  const srvIncome = GOVERNMENT_SERVICES.find((s) => s.id === 'srv-income')!;
  const report = runAIVerification({
    applicationId: 'GOV-2026-INC-9999',
    citizenId: INITIAL_CITIZEN_PROFILE.id,
    service: srvIncome,
    formData: {
      applicantFullName: INITIAL_CITIZEN_PROFILE.fullName,
      declaredAddress: INITIAL_CITIZEN_PROFILE.address,
      annualIncome: 420000,
      applicantAge: 32,
      purpose: 'Grant application',
      consentToShareVerifiedId: true,
    },
    documents: [
      { id: '1', name: 'National Civic Identity', category: 'ID', uploadedAt: '2026-11-29', verified: true, source: 'Verified Vault', checksum: 'abc' },
      { id: '2', name: 'Proof of Residential Address', category: 'Addr', uploadedAt: '2026-11-29', verified: true, source: 'Verified Vault', checksum: 'def' },
      { id: '3', name: 'Annual Tax Return or Payroll Statement', category: 'Tax', uploadedAt: '2026-11-29', verified: true, source: 'Verified Vault', checksum: 'ghi' },
    ],
    verifiedProfileName: INITIAL_CITIZEN_PROFILE.fullName,
    verifiedProfileAddress: INITIAL_CITIZEN_PROFILE.address,
    existingApplications: INITIAL_APPLICATIONS,
  });

  assert.equal(report.completenessScore, 100);
  assert.equal(report.missingDocuments.length, 0);
  assert.equal(report.duplicateDetected, false);
  assert.equal(report.eligibilityPassed, true);
  assert.equal(report.requiresHumanDecision, true);
  assert.equal(report.recommendedAction, 'Ready for Officer Approval');
});

test('runAIVerification detects missing documents, duplicates, eligibility failures, and inconsistencies', () => {
  const srvDriving = GOVERNMENT_SERVICES.find((s) => s.id === 'srv-driving')!;
  const report = runAIVerification({
    applicationId: 'GOV-2026-DRV-9998',
    citizenId: INITIAL_CITIZEN_PROFILE.id,
    service: srvDriving,
    formData: {
      applicantFullName: 'Wrong Name',
      declaredAddress: '999 Unknown Rd',
      applicantAge: 16,
      purpose: 'Duplicate test',
      consentToShareVerifiedId: false,
    },
    documents: [
      { id: '1', name: 'National Civic Identity', category: 'ID', uploadedAt: '2026-11-29', verified: true, source: 'Verified Vault', checksum: 'abc' },
    ],
    verifiedProfileName: INITIAL_CITIZEN_PROFILE.fullName,
    verifiedProfileAddress: INITIAL_CITIZEN_PROFILE.address,
    existingApplications: INITIAL_APPLICATIONS,
  });

  assert.equal(report.missingDocuments.length, 2);
  assert.equal(report.duplicateDetected, true);
  assert.equal(report.duplicateRefId, 'GOV-2026-DRV-1042');
  assert.equal(report.eligibilityPassed, false);
  assert.ok(report.inconsistencies.length >= 2);
  assert.equal(report.recommendedAction, 'Request Missing Documents');
});

test('generateAssistantResponse handles income certificate query and application reference lookup', () => {
  const incomeReply = generateAssistantResponse(
    'I want to apply for an income certificate.',
    'en',
    GOVERNMENT_SERVICES,
    INITIAL_APPLICATIONS
  );
  assert.equal(incomeReply.suggestedServiceId, 'srv-income');
  assert.equal(incomeReply.canStartGuidedApply, true);
  assert.ok((incomeReply.requiredDocuments?.length ?? 0) >= 3);

  const statusReply = generateAssistantResponse(
    'Check status of GOV-2026-DRV-1042',
    'en',
    GOVERNMENT_SERVICES,
    INITIAL_APPLICATIONS
  );
  assert.ok(statusReply.text.includes('GOV-2026-DRV-1042'));
  assert.ok(statusReply.text.includes('Officer Review'));
});

test('generateWapaSupportResponse handles login/photo/ticket intents and application status routing', () => {
  const loginHelp = generateWapaSupportResponse(
    'Google login or Phone OTP help',
    GOVERNMENT_SERVICES,
    INITIAL_APPLICATIONS
  );
  assert.ok(loginHelp.text.includes('Google Sign-In'));
  assert.equal(loginHelp.actionLink?.to, '/dashboard');

  const photoHelp = generateWapaSupportResponse(
    'How do I upload a profile photo?',
    GOVERNMENT_SERVICES,
    INITIAL_APPLICATIONS
  );
  assert.equal(photoHelp.actionLink?.to, '/identity');

  const ticketHelp = generateWapaSupportResponse(
    'I want to raise a support ticket',
    GOVERNMENT_SERVICES,
    INITIAL_APPLICATIONS
  );
  assert.equal(ticketHelp.switchToTicket, true);

  const trackingHelp = generateWapaSupportResponse(
    'Check status of GOV-2026-DRV-1042',
    GOVERNMENT_SERVICES,
    INITIAL_APPLICATIONS
  );
  assert.ok(trackingHelp.text.includes('GOV-2026-DRV-1042'));
  assert.equal(trackingHelp.actionLink?.to, '/tracking');
  assert.match(createSupportTicketRef(), /^WAPA-SUP-\d{4}$/);
});

import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Lock,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import { DOCUMENT_PORTAL_MAP, SERVICE_PORTAL_MAP } from '../data/indianGovPortals';
import type { ApplicationRecord, GovernmentService, SubmittedDocument } from '../types/civic';
import { ServiceIcon } from './ServiceIcon';

interface ApplyServiceModalProps {
  service: GovernmentService | null;
  onClose: () => void;
}

export function ApplyServiceModal({ service, onClose }: ApplyServiceModalProps) {
  const { citizen, submitApplication } = useCivic();
  const navigate = useNavigate();

  const [applicantFullName, setApplicantFullName] = useState(citizen.fullName);
  const [declaredAddress, setDeclaredAddress] = useState(citizen.address);
  const [annualIncome, setAnnualIncome] = useState(String(citizen.annualIncomeDeclared));
  const [applicantAge, setApplicantAge] = useState('32');
  const [residencyYears, setResidencyYears] = useState(String(citizen.residencyYears));
  const [purpose, setPurpose] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [attachedDocs, setAttachedDocs] = useState<string[]>(() => {
    if (!service) return [];
    const vaultNames = new Set(citizen.vaultDocuments.map((d) => d.name));
    return service.requiredDocuments.filter((req) => vaultNames.has(req));
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedApp, setSubmittedApp] = useState<ApplicationRecord | null>(null);

  const vaultNames = useMemo(
    () => new Set(citizen.vaultDocuments.map((d) => d.name)),
    [citizen.vaultDocuments]
  );

  // Reset modal form state and pre-attach matching vault documents whenever a service is opened.
  useEffect(() => {
    if (!service) return;
    setApplicantFullName(citizen.fullName);
    setDeclaredAddress(citizen.address);
    setAnnualIncome(String(citizen.annualIncomeDeclared));
    setApplicantAge('32');
    setResidencyYears(String(citizen.residencyYears));
    setPurpose('');
    setConsentChecked(false);
    setAttachedDocs(service.requiredDocuments.filter((req) => vaultNames.has(req)));
    setFormError(null);
    setSubmittedApp(null);
  }, [service, citizen.fullName, citizen.address, citizen.annualIncomeDeclared, citizen.residencyYears, vaultNames]);

  if (!service) return null;

  const serviceGovPortal = SERVICE_PORTAL_MAP[service.id];

  const toggleDoc = (docName: string) => {
    setAttachedDocs((prev) =>
      prev.includes(docName) ? prev.filter((d) => d !== docName) : [...prev, docName]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantFullName.trim()) {
      setFormError('Please enter your full legal name.');
      return;
    }
    if (!declaredAddress.trim()) {
      setFormError('Please provide your current residential address.');
      return;
    }
    if (!purpose.trim()) {
      setFormError('Please briefly state the purpose of this application.');
      return;
    }
    if (!consentChecked) {
      setFormError(
        `Explicit consent is required to share your verified identity with ${service.departmentName}.`
      );
      return;
    }

    setFormError(null);

    const selectedDocuments: SubmittedDocument[] = attachedDocs.map((docName, index) => ({
      id: `sub-doc-${Date.now()}-${index}`,
      name: docName,
      category: vaultNames.has(docName) ? 'Verified Vault' : 'Uploaded Record',
      uploadedAt: new Date().toISOString().slice(0, 10),
      verified: true,
      source: vaultNames.has(docName) ? 'Verified Vault' : 'Direct Upload',
      checksum: `sha256:${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 5)}`,
    }));

    const created = submitApplication({
      serviceId: service.id,
      formData: {
        applicantFullName: applicantFullName.trim(),
        declaredAddress: declaredAddress.trim(),
        annualIncome: service.requiresIncomeLimit ? Number(annualIncome) || 0 : undefined,
        applicantAge: Number(applicantAge) || 32,
        residencyYears: Number(residencyYears) || 1,
        purpose: purpose.trim(),
        consentToShareVerifiedId: consentChecked,
      },
      selectedDocuments,
    });

    setSubmittedApp(created);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#263238]/40 dark:bg-black/60 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
    >
      <div className="civic-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E6EBED] dark:border-[#384447]">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#E6F7F5] dark:bg-[#20B8A9]/15 text-[#158479] dark:text-[#58D6C7] flex items-center justify-center shrink-0">
              <ServiceIcon name={service.iconName} className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="apply-modal-title"
                className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7]"
              >
                {submittedApp ? 'Application Submitted' : `Apply for ${service.name}`}
              </h2>
              <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                {service.departmentName} · {service.estimatedProcessingLabel} · {service.feeLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close application modal"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#5C6B73] hover:bg-[#F5F7F8] dark:text-[#A3B1B6] dark:hover:bg-[#202729]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedApp ? (
          <div className="pt-6 space-y-5">
            <div className="p-5 rounded-2xl bg-[#ECFDF3] dark:bg-[#16803C]/15 border border-[#C6F0D6] dark:border-[#236B3D] flex items-start gap-3.5">
              <CheckCircle2 className="w-5 h-5 text-[#16803C] dark:text-[#5CD68D] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#16803C] dark:text-[#5CD68D]">
                  Reference ID issued: <span className="font-mono">{submittedApp.id}</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#263238] dark:text-[#DCE4E6]">
                  AI pre-validation completed with a{' '}
                  <strong className="tabular-nums">{submittedApp.aiReport.completenessScore}%</strong>{' '}
                  completeness score. Current status: <strong>{submittedApp.status}</strong>. Final
                  decision will be made by an authorized departmental officer.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-[#F5F7F8] dark:bg-[#202729]">
                <span className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">Assigned Officer</span>
                <p className="mt-0.5 font-semibold text-[#263238] dark:text-[#F3F7F7]">
                  {submittedApp.assignedOfficer}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F5F7F8] dark:bg-[#202729]">
                <span className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">AI Pre-Check Summary</span>
                <p className="mt-0.5 font-semibold text-[#263238] dark:text-[#F3F7F7]">
                  {submittedApp.aiReport.recommendedAction}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#5C6B73] dark:text-[#A3B1B6] hover:bg-[#F5F7F8] dark:hover:bg-[#202729] whitespace-nowrap"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate(`/tracking/${submittedApp.id}`);
                }}
                className="btn-teal px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap"
              >
                Track Application
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="pt-5 space-y-5" noValidate>
            <div className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#202729] space-y-2">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#20B8A9] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
                  <span className="font-semibold text-[#263238] dark:text-[#F3F7F7]">
                    Verified Identity Available (••••-••••-4821)
                  </span>{' '}
                  — Your verified profile fields are pre-filled locally. Data is never shared with{' '}
                  {service.departmentName} until you grant consent below.
                </div>
              </div>
              {serviceGovPortal && (
                <div className="pl-8 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#5C6B73] dark:text-[#A3B1B6]">
                    Official Indian Gov Portal:
                  </span>
                  <a
                    href={serviceGovPortal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#158479] dark:text-[#58D6C7] hover:underline"
                  >
                    <span>{serviceGovPortal.portalName}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="apply-fullname"
                  className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
                >
                  Full Legal Name
                </label>
                <input
                  id="apply-fullname"
                  type="text"
                  value={applicantFullName}
                  onChange={(e) => setApplicantFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
                />
              </div>

              <div>
                <label
                  htmlFor="apply-age"
                  className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
                >
                  Applicant Age
                </label>
                <input
                  id="apply-age"
                  type="number"
                  min={1}
                  max={120}
                  value={applicantAge}
                  onChange={(e) => setApplicantAge(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm tabular-nums bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="apply-address"
                className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
              >
                Residential Address
              </label>
              <input
                id="apply-address"
                type="text"
                value={declaredAddress}
                onChange={(e) => setDeclaredAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {typeof service.requiresIncomeLimit === 'number' && (
                <div>
                  <label
                    htmlFor="apply-income"
                    className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
                  >
                    Declared Annual Income (INR ₹)
                  </label>
                  <input
                    id="apply-income"
                    type="number"
                    min={0}
                    value={annualIncome}
                    onChange={(e) => setAnnualIncome(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm tabular-nums bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
                  />
                </div>
              )}

              {typeof service.requiresResidencyYears === 'number' && (
                <div>
                  <label
                    htmlFor="apply-residency"
                    className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
                  >
                    Years at Current Residence
                  </label>
                  <input
                    id="apply-residency"
                    type="number"
                    min={0}
                    value={residencyYears}
                    onChange={(e) => setResidencyYears(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm tabular-nums bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
                  />
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="apply-purpose"
                className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1.5"
              >
                Purpose of Request
              </label>
              <input
                id="apply-purpose"
                type="text"
                placeholder="e.g., Public scholarship verification, business registration"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-2">
                Required Documents ({attachedDocs.length} of {service.requiredDocuments.length} attached)
              </p>
              <div className="space-y-2">
                {service.requiredDocuments.map((docName) => {
                  const isAttached = attachedDocs.includes(docName);
                  const inVault = vaultNames.has(docName);
                  const docPortal = DOCUMENT_PORTAL_MAP[docName];
                  return (
                    <div
                      key={docName}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-[#E6EBED] dark:border-[#384447] bg-white dark:bg-[#202729]"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#263238] dark:text-[#F3F7F7] truncate">
                          {docName}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                          <span>
                            {inVault ? 'Available in Encrypted Identity Vault' : 'Direct upload required'}
                          </span>
                          {docPortal && (
                            <>
                              <span aria-hidden="true">·</span>
                              <a
                                href={docPortal.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-[#158479] dark:text-[#58D6C7] hover:underline"
                              >
                                <span>{docPortal.portalName}</span>
                                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                              </a>
                            </>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleDoc(docName)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                          isAttached
                            ? 'bg-[#ECFDF3] dark:bg-[#16803C]/20 text-[#16803C] dark:text-[#5CD68D]'
                            : 'btn-soft-teal'
                        }`}
                      >
                        {isAttached ? (
                          <>
                            <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Attached</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{inVault ? 'Reuse Vault' : 'Attach File'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <label className="flex items-start gap-3 p-3.5 rounded-xl border border-[#E6EBED] dark:border-[#384447] cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#20B8A9] rounded"
              />
              <span className="text-xs leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
                <strong className="text-[#263238] dark:text-[#F3F7F7]">
                  Consent-based data sharing:
                </strong>{' '}
                I authorize GovFlow Ai to share my verified identity attributes and attached records
                solely with <strong>{service.departmentName}</strong> for processing this request.
              </span>
            </label>

            {formError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#FEF2F2] dark:bg-[#C83E3E]/15 border border-[#FAD4D4] dark:border-[#7F2929] text-xs font-medium text-[#C83E3E] dark:text-[#F48484]"
              >
                {formError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6EBED] dark:border-[#384447]">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                <Lock className="w-3.5 h-3.5 text-[#20B8A9]" aria-hidden="true" />
                Encrypted & human-reviewed
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#5C6B73] dark:text-[#A3B1B6] hover:bg-[#F5F7F8] dark:hover:bg-[#202729] whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-teal px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap"
                >
                  Submit Application
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

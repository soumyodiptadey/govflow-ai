import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  FileWarning,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import { ApplicationStatusText } from '../components/StatusIndicator';
import { TimelineTracker } from '../components/TimelineTracker';
import { useCivic } from '../context/CivicContext';

export function ApplicationTrackingPage() {
  const { id: routeId } = useParams();
  const { applications, uploadMissingDocument } = useCivic();

  const [lookupInput, setLookupInput] = useState(routeId ?? '');
  const [selectedId, setSelectedId] = useState<string>(
    routeId && applications.some((a) => a.id === routeId)
      ? routeId
      : applications[0]?.id ?? ''
  );
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (routeId && applications.some((a) => a.id === routeId)) {
      setSelectedId(routeId);
      setLookupInput(routeId);
      setLookupError(null);
    }
  }, [routeId, applications]);

  const selectedApp =
    applications.find((a) => a.id === selectedId) ?? applications[0] ?? null;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) {
      setLookupError('Enter an Application Reference ID (e.g., GOV-2026-DRV-1042).');
      return;
    }
    const found = applications.find((a) => a.id.toUpperCase() === cleaned);
    if (!found) {
      setLookupError(`No application found with reference ID "${cleaned}".`);
      return;
    }
    setLookupError(null);
    setSelectedId(found.id);
  };

  const handleQuickUploadMissing = (docName: string) => {
    if (!selectedApp) return;
    uploadMissingDocument(selectedApp.id, docName);
    setUploadSuccess(`Uploaded "${docName}". AI pre-check refreshed and routed to officer review.`);
    setTimeout(() => setUploadSuccess(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
          Application Tracking
        </h1>
        <p className="mt-1 text-sm text-[#5C6B73] dark:text-[#A3B1B6]">
          Follow every stage from submission and identity verification to AI pre-checks and final officer approval.
        </p>
      </div>

      {/* Reference ID Lookup Bar */}
      <form
        onSubmit={handleLookup}
        className="civic-card p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
        role="search"
        aria-label="Track application by reference ID"
      >
        <div className="flex items-center gap-3 flex-1 px-3 py-1.5">
          <Search className="w-4 h-4 text-[#20B8A9] shrink-0" aria-hidden="true" />
          <label htmlFor="tracking-ref-input" className="sr-only">
            Application Reference ID
          </label>
          <input
            id="tracking-ref-input"
            type="text"
            value={lookupInput}
            onChange={(e) => setLookupInput(e.target.value)}
            placeholder="Enter Application ID (e.g., GOV-2026-DRV-1042)"
            className="w-full bg-transparent text-sm font-mono text-[#263238] dark:text-[#F3F7F7] placeholder:font-sans placeholder:text-[#78858B] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="btn-teal px-5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0"
        >
          Track ID
        </button>
      </form>

      {lookupError && (
        <p role="alert" className="text-xs font-medium text-[#C83E3E] dark:text-[#F48484]">
          {lookupError}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Applications List */}
        <section className="lg:col-span-4 civic-card p-4 space-y-2">
          <h2 className="px-2 pt-1 pb-2 font-display text-sm font-bold text-[#263238] dark:text-[#F3F7F7]">
            Tracked Applications ({applications.length})
          </h2>
          {applications.map((app) => {
            const active = app.id === selectedApp?.id;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => {
                  setSelectedId(app.id);
                  setLookupInput(app.id);
                  setLookupError(null);
                }}
                className={`w-full text-left p-3.5 rounded-2xl border transition-colors ${
                  active
                    ? 'bg-[#E6F7F5]/80 dark:bg-[#20B8A9]/18 border-[#20B8A9]/50'
                    : 'bg-white dark:bg-[#202729] border-[#E6EBED] dark:border-[#384447] hover:border-[#20B8A9]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                    {app.id}
                  </span>
                  <ApplicationStatusText status={app.status} />
                </div>
                <p className="mt-1 text-sm font-semibold text-[#263238] dark:text-[#F3F7F7] truncate">
                  {app.serviceName}
                </p>
                <p className="mt-0.5 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                  {app.departmentName}
                </p>
              </button>
            );
          })}
        </section>

        {/* Detailed Interactive Timeline Panel */}
        {selectedApp && (
          <section className="lg:col-span-8 civic-card p-6 sm:p-7 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E6EBED] dark:border-[#384447]">
              <div>
                <p className="text-xs font-mono font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                  {selectedApp.id}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#263238] dark:text-[#F3F7F7]">
                  {selectedApp.serviceName}
                </h2>
                <p className="mt-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                  Submitted {selectedApp.submittedAt} · {selectedApp.departmentName} · Est.{' '}
                  {selectedApp.estimatedCompletion}
                </p>
              </div>
              <ApplicationStatusText status={selectedApp.status} />
            </div>

            {/* Metadata Strip */}
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pb-5 border-b border-[#E6EBED] dark:border-[#384447]">
              <div>
                <dt className="text-[#5C6B73] dark:text-[#A3B1B6]">Applicant</dt>
                <dd className="mt-0.5 font-semibold text-[#263238] dark:text-[#F3F7F7]">
                  {selectedApp.citizenName}
                </dd>
              </div>
              <div>
                <dt className="text-[#5C6B73] dark:text-[#A3B1B6]">Masked Civic ID</dt>
                <dd className="mt-0.5 font-mono font-semibold text-[#263238] dark:text-[#F3F7F7]">
                  {selectedApp.maskedCivicId}
                </dd>
              </div>
              <div>
                <dt className="text-[#5C6B73] dark:text-[#A3B1B6]">AI Completeness</dt>
                <dd className="mt-0.5 font-mono font-semibold tabular-nums text-[#0F6D63] dark:text-[#58D6C7]">
                  {selectedApp.aiReport.completenessScore}%
                </dd>
              </div>
              <div>
                <dt className="text-[#5C6B73] dark:text-[#A3B1B6]">Assigned Officer</dt>
                <dd className="mt-0.5 font-semibold text-[#263238] dark:text-[#F3F7F7]">
                  {selectedApp.assignedOfficer}
                </dd>
              </div>
            </dl>

            {/* Missing Document Resolution Action */}
            {selectedApp.status === 'Awaiting Documents' &&
              selectedApp.aiReport.missingDocuments.length > 0 && (
                <div className="p-4 rounded-2xl bg-[#FFFBEB] dark:bg-[#B45309]/15 border border-[#F6DFAC] dark:border-[#6B4411] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <FileWarning className="w-5 h-5 text-[#B45309] dark:text-[#F5B95B] shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-semibold text-[#263238] dark:text-[#F3F7F7]">
                        Missing Document Requested
                      </p>
                      <p className="mt-0.5 text-[#5C6B73] dark:text-[#DCE4E6]">
                        Upload <strong>{selectedApp.aiReport.missingDocuments[0]}</strong> to
                        resume officer review.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleQuickUploadMissing(selectedApp.aiReport.missingDocuments[0])
                    }
                    className="btn-teal inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Upload Document</span>
                  </button>
                </div>
              )}

            {uploadSuccess && (
              <p className="text-xs font-medium text-[#16803C] dark:text-[#5CD68D]">
                {uploadSuccess}
              </p>
            )}

            {/* 6-Stage Timeline */}
            <div>
              <h3 className="font-display text-sm font-bold text-[#263238] dark:text-[#F3F7F7] mb-5">
                Verification & Adjudication Progress
              </h3>
              <TimelineTracker stages={selectedApp.timeline} />
            </div>

            {/* Officer Notes & AI Summary Footer */}
            <div className="pt-5 border-t border-[#E6EBED] dark:border-[#384447] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="flex items-start gap-2 text-[#5C6B73] dark:text-[#A3B1B6]">
                <Sparkles className="w-4 h-4 text-[#20B8A9] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{selectedApp.aiReport.summary}</span>
              </div>
              <Link
                to="/verification"
                className="font-semibold text-[#0F6D63] dark:text-[#58D6C7] hover:underline whitespace-nowrap shrink-0"
              >
                Inspect AI Dossier →
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileWarning,
  ShieldAlert,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type { ApplicationStatus, IdentityVerificationState } from '../types/civic';

export function ApplicationStatusText({ status }: { status: ApplicationStatus }) {
  switch (status) {
    case 'Approved':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16803C] dark:text-[#5CD68D] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Approved</span>
        </span>
      );
    case 'Rejected':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C83E3E] dark:text-[#F48484] whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Rejected</span>
        </span>
      );
    case 'Awaiting Documents':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#F5B95B] whitespace-nowrap">
          <FileWarning className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Awaiting Documents</span>
        </span>
      );
    case 'Officer Review':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#158479] dark:text-[#58D6C7] whitespace-nowrap">
          <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Officer Review</span>
        </span>
      );
    case 'Under AI Review':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#158479] dark:text-[#58D6C7] whitespace-nowrap">
          <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Under AI Review</span>
        </span>
      );
    case 'Submitted':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6B73] dark:text-[#A3B1B6] whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Submitted</span>
        </span>
      );
  }
}

export function IdentityStatusText({ state }: { state: IdentityVerificationState }) {
  switch (state) {
    case 'Verified':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16803C] dark:text-[#5CD68D] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Verified</span>
        </span>
      );
    case 'Verification Pending':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#F5B95B] whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Verification Pending</span>
        </span>
      );
    case 'Action Required':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C83E3E] dark:text-[#F48484] whitespace-nowrap">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Action Required</span>
        </span>
      );
    case 'Not Verified':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6B73] dark:text-[#A3B1B6] whitespace-nowrap">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Not Verified</span>
        </span>
      );
  }
}

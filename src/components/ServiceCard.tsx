import { ArrowRight, Clock, ExternalLink, FileText } from 'lucide-react';
import { SERVICE_PORTAL_MAP } from '../data/indianGovPortals';
import type { GovernmentService } from '../types/civic';
import { ServiceIcon } from './ServiceIcon';

interface ServiceCardProps {
  service: GovernmentService;
  onApply: (service: GovernmentService) => void;
  compact?: boolean;
}

export function ServiceCard({ service, onApply, compact = false }: ServiceCardProps) {
  const govPortal = SERVICE_PORTAL_MAP[service.id];
  return (
    <article className="civic-card p-6 flex flex-col justify-between gap-5 hover:border-[#20B8A9]/45 dark:hover:border-[#38C9B8]/45 transition-colors">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#E6F7F5] dark:bg-[#20B8A9]/15 text-[#158479] dark:text-[#58D6C7] flex items-center justify-center shrink-0">
            <ServiceIcon name={service.iconName} className="w-5 h-5" />
          </div>
          <span className="text-xs font-medium text-[#5C6B73] dark:text-[#A3B1B6] text-right">
            {service.departmentName}
          </span>
        </div>

        <div>
          <p className="text-xs font-medium text-[#158479] dark:text-[#58D6C7]">
            {service.category}
          </p>
          <h3 className="mt-1 font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7] leading-snug">
            {service.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
            {service.shortDescription}
          </p>
        </div>

        {!compact && (
          <div className="pt-3 border-t border-[#E6EBED] dark:border-[#384447] space-y-3 text-xs">
            <div>
              <p className="font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1">
                Eligibility
              </p>
              <ul className="space-y-1 text-[#5C6B73] dark:text-[#A3B1B6]">
                {service.eligibility.map((item) => (
                  <li key={item} className="leading-relaxed">
                    · {item}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1">
                Required Documents
              </p>
              <p className="text-[#5C6B73] dark:text-[#A3B1B6] leading-relaxed">
                {service.requiredDocuments.join(' · ')}
              </p>
            </div>

            {govPortal && (
              <div className="pt-1">
                <a
                  href={govPortal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#158479] dark:text-[#58D6C7] hover:underline"
                >
                  <span>Indian Gov Portal: {govPortal.portalName}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-[#E6EBED] dark:border-[#384447] flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6] tabular-nums">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#20B8A9]" aria-hidden="true" />
            {service.estimatedProcessingLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-medium text-[#263238] dark:text-[#F3F7F7]">
            <FileText className="w-3.5 h-3.5 text-[#20B8A9]" aria-hidden="true" />
            {service.feeLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onApply(service)}
          aria-label={`Apply now for ${service.name}`}
          className="btn-teal inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0"
        >
          <span>Apply Now</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

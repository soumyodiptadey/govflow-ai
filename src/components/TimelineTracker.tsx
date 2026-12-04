import { AlertTriangle, Check, Clock, CircleDot } from 'lucide-react';
import type { TimelineStage } from '../types/civic';

interface TimelineTrackerProps {
  stages: TimelineStage[];
  compact?: boolean;
}

export function TimelineTracker({ stages, compact = false }: TimelineTrackerProps) {
  return (
    <ol className="relative space-y-0" aria-label="Application progress timeline">
      {stages.map((stage, idx) => {
        const isLast = idx === stages.length - 1;

        const nodeClasses = {
          completed: 'bg-[#20B8A9] text-white border-[#20B8A9]',
          current:
            'bg-[#E6F7F5] dark:bg-[#20B8A9]/20 text-[#0F6D63] dark:text-[#58D6C7] border-[#20B8A9]',
          attention:
            'bg-[#FFFBEB] dark:bg-[#B45309]/20 text-[#B45309] dark:text-[#F5B95B] border-[#D97706]',
          pending:
            'bg-[#F5F7F8] dark:bg-[#202729] text-[#78858B] dark:text-[#7D8C92] border-[#DCE3E6] dark:border-[#3F4D51]',
        }[stage.status];

        const lineClass =
          stage.status === 'completed'
            ? 'bg-[#20B8A9]/45'
            : 'bg-[#E6EBED] dark:bg-[#384447]';

        return (
          <li key={stage.key} className="relative flex gap-4">
            <div className="flex flex-col items-center">
              <div
                className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 z-10 ${nodeClasses}`}
              >
                {stage.status === 'completed' && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                {stage.status === 'current' && <CircleDot className="w-3.5 h-3.5" aria-hidden="true" />}
                {stage.status === 'attention' && (
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {stage.status === 'pending' && <Clock className="w-3.5 h-3.5" aria-hidden="true" />}
              </div>
              {!isLast && <div className={`w-0.5 flex-1 min-h-7 ${lineClass}`} aria-hidden="true" />}
            </div>

            <div className={`pb-5 ${isLast ? 'pb-0' : ''} flex-1 min-w-0`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p
                  className={`text-sm font-semibold ${
                    stage.status === 'pending'
                      ? 'text-[#78858B] dark:text-[#8E9CA2]'
                      : 'text-[#263238] dark:text-[#F3F7F7]'
                  }`}
                >
                  {stage.label}
                </p>
                {stage.timestamp && (
                  <span className="text-xs font-mono tabular-nums text-[#5C6B73] dark:text-[#A3B1B6]">
                    {stage.timestamp}
                  </span>
                )}
              </div>
              {!compact && (stage.actor || stage.note) && (
                <p className="mt-0.5 text-xs leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
                  {stage.actor && <span className="font-medium text-[#263238] dark:text-[#DCE4E6]">{stage.actor}</span>}
                  {stage.actor && stage.note && <span aria-hidden="true"> · </span>}
                  {stage.note}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

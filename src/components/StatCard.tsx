import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  accent?: 'default' | 'teal' | 'success' | 'warning' | 'error';
}

export function StatCard({
  label,
  value,
  subtitle,
  icon: Icon,
  accent = 'default',
}: StatCardProps) {
  const iconTone = {
    default: 'bg-[#F0F4F6] text-[#263238] dark:bg-[#222B2D] dark:text-[#D9E3E6]',
    teal: 'bg-[#E6F7F5] text-[#158479] dark:bg-[#20B8A9]/15 dark:text-[#58D6C7]',
    success: 'bg-[#ECFDF3] text-[#16803C] dark:bg-[#16803C]/20 dark:text-[#5CD68D]',
    warning: 'bg-[#FFFBEB] text-[#B45309] dark:bg-[#B45309]/20 dark:text-[#F5B95B]',
    error: 'bg-[#FEF2F2] text-[#C83E3E] dark:bg-[#C83E3E]/20 dark:text-[#F48484]',
  }[accent];

  return (
    <div className="civic-card p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-[#5C6B73] dark:text-[#A3B1B6]">
          {label}
        </span>
        {Icon && (
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconTone}`}>
            <Icon className="w-4 h-4" aria-hidden="true" />
          </div>
        )}
      </div>
      <div>
        <div className="font-display text-3xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7] tabular-nums">
          {value}
        </div>
        {subtitle && (
          <p className="mt-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

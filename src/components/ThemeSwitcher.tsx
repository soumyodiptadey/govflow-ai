import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import type { ThemeMode } from '../types/civic';

interface ThemeSwitcherProps {
  compact?: boolean;
}

const MODES: { id: ThemeMode; label: string; icon: typeof Sun }[] = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
];

export function ThemeSwitcher({ compact = false }: ThemeSwitcherProps) {
  const { theme, setTheme } = useTheme();

  if (compact) {
    return (
      <div
        role="group"
        aria-label="Theme appearance"
        className="inline-flex items-center p-0.5 rounded-xl bg-[#EEF2F4] dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447]"
      >
        {MODES.map(({ id, label, icon: Icon }) => {
          const active = theme === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTheme(id)}
              aria-label={`Switch to ${label} theme`}
              aria-pressed={active}
              title={`${label} mode`}
              className={`inline-flex items-center justify-center w-8 h-8 rounded-[10px] text-xs font-medium whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white dark:bg-[#323D40] text-[#158479] dark:text-[#6CE0D2] shadow-xs'
                  : 'text-[#5C6B73] dark:text-[#A3B1B6] hover:text-[#263238] dark:hover:text-[#F3F7F7]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Theme appearance"
      className="inline-flex items-center p-1 rounded-xl bg-[#EEF2F4] dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447]"
    >
      {MODES.map(({ id, label, icon: Icon }) => {
        const active = theme === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            aria-pressed={active}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-medium whitespace-nowrap shrink-0 ${
              active
                ? 'bg-white dark:bg-[#323D40] text-[#158479] dark:text-[#6CE0D2] shadow-xs'
                : 'text-[#5C6B73] dark:text-[#A3B1B6] hover:text-[#263238] dark:hover:text-[#F3F7F7]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

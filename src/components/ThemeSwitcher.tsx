import React from 'react';
import { Contrast, Moon, Sun } from 'lucide-react';
import { AppTheme, THEME_OPTIONS } from '../hooks/useTheme';

interface ThemeSwitcherProps {
  theme: AppTheme;
  onChangeTheme: (theme: AppTheme) => void;
  variant?: 'compact' | 'cards';
}

const THEME_ICONS: Record<AppTheme, React.FC<{ className?: string }>> = {
  dark: Moon,
  light: Sun,
  gray: Contrast,
};

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  theme,
  onChangeTheme,
  variant = 'compact',
}) => {
  if (variant === 'cards') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {THEME_OPTIONS.map((opt) => {
          const Icon = THEME_ICONS[opt.id];
          const isActive = theme === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeTheme(opt.id)}
              className={`p-3.5 rounded-xl border text-right transition-all cursor-pointer space-y-2.5 ${
                isActive
                  ? 'bg-canvas border-accent ring-1 ring-accent'
                  : 'bg-canvas/60 border-line hover:border-line-hover'
              }`}
            >
              {/* Color swatch preview */}
              <div
                className="h-9 w-full rounded-lg border border-black/15 flex items-center justify-between px-2.5"
                style={{ backgroundColor: opt.swatchBg }}
              >
                <div
                  className="h-4 w-10 rounded"
                  style={{ backgroundColor: opt.swatchCard }}
                />
                <div
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: opt.swatchAccent }}
                />
              </div>

              <div className="space-y-0.5">
                <div className="flex items-center justify-between text-xs font-extrabold text-ink">
                  <span className="flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5 text-accent" />
                    {opt.label}
                  </span>
                  {isActive && <span className="text-accent">✓</span>}
                </div>
                <p className="text-[11px] text-muted leading-snug">
                  {opt.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  // Compact segmented control for top navbar
  return (
    <div
      role="group"
      aria-label="تغيير مظهر التطبيق"
      className="flex items-center gap-0.5 p-1 rounded-xl bg-surface border border-line shrink-0"
    >
      {THEME_OPTIONS.map((opt) => {
        const Icon = THEME_ICONS[opt.id];
        const isActive = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChangeTheme(opt.id)}
            title={`المظهر: ${opt.label}`}
            aria-pressed={isActive}
            className={`flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isActive
                ? 'bg-accent text-on-accent'
                : 'text-muted hover:text-ink hover:bg-elevated'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">{opt.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
};

import React from 'react';
import { AppTheme } from '../hooks/useTheme';
import { PWAInstallButton } from './PWAInstallButton';
import { ThemeSwitcher } from './ThemeSwitcher';

export type MainTab =
  | 'landing'
  | 'dashboard'
  | 'journey'
  | 'lab'
  | 'academy'
  | 'observatory'
  | 'achievements'
  | 'profile';

interface NavbarProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
  onQuickResume: () => void;
  hasInProgressSession: boolean;
  theme: AppTheme;
  onChangeTheme: (theme: AppTheme) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  onQuickResume,
  hasInProgressSession,
  theme,
  onChangeTheme,
}) => {
  const navItems: { id: MainTab; label: string }[] = [
    { id: 'dashboard', label: 'لوحة القيادة' },
    { id: 'journey', label: 'رحلة القرارات' },
    { id: 'lab', label: 'مختبر التفكير' },
    { id: 'academy', label: 'الأكاديمية' },
    { id: 'observatory', label: 'مرصد التطور' },
  ];

  return (
    <header className="sticky top-0 z-40 safe-pt bg-canvas/95 backdrop-blur-md border-b border-line">
      <div className="flex items-center justify-between gap-3 sm:gap-6 px-4 sm:px-6 py-3 sm:py-4">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className="text-base sm:text-xl font-extrabold tracking-tight text-ink hover:text-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
        >
          <img
            src="/icon.svg"
            alt=""
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg shrink-0"
          />
          <span className="sm:hidden">بوصلة</span>
          <span className="hidden sm:inline">بوصلة | BOUSALAH</span>
        </button>

        {/* Zone 2: Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-semibold text-muted">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  isActive
                    ? 'text-accent border-accent'
                    : 'text-muted border-transparent hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Switcher + Install App + Primary Action */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <ThemeSwitcher theme={theme} onChangeTheme={onChangeTheme} />
          <PWAInstallButton variant="compact" />
          <button
            type="button"
            onClick={onQuickResume}
            className="hidden sm:inline-flex px-4 py-2 text-xs font-bold text-on-accent bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasInProgressSession ? 'متابعة الجلسة' : 'بدء موقف جديد'}
          </button>
        </div>
      </div>
    </header>
  );
};

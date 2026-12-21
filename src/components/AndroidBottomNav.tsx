import React from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  FlaskConical,
  Home,
  User,
} from 'lucide-react';
import { MainTab } from './Navbar';

interface AndroidBottomNavProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
}

const ITEMS: {
  id: MainTab;
  label: string;
  Icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'الرئيسية', Icon: Home },
  { id: 'journey', label: 'القرارات', Icon: Compass },
  { id: 'lab', label: 'المختبر', Icon: FlaskConical },
  { id: 'academy', label: 'الأكاديمية', Icon: BookOpen },
  { id: 'observatory', label: 'التطور', Icon: BarChart3 },
  { id: 'profile', label: 'حسابي', Icon: User },
];

export const AndroidBottomNav: React.FC<AndroidBottomNavProps> = ({
  activeTab,
  onSelectTab,
}) => {
  return (
    <nav
      aria-label="التنقل الرئيسي للتطبيق"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-md border-t border-line android-bottom-nav"
    >
      <div className="grid grid-cols-6 gap-0.5 px-1 pt-1.5">
        {ITEMS.map(({ id, label, Icon }) => {
          const isActive =
            activeTab === id ||
            (id === 'profile' && activeTab === 'achievements');
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl min-h-[48px] transition-colors cursor-pointer ${
                isActive
                  ? 'text-accent bg-accent/10'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-bold leading-none whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

import { useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../core/constants';

export type AppTheme = 'dark' | 'light' | 'gray';

const THEME_STORAGE_KEY = STORAGE_KEYS.THEME;

export const THEME_OPTIONS: {
  id: AppTheme;
  label: string;
  shortLabel: string;
  description: string;
  swatchBg: string;
  swatchCard: string;
  swatchAccent: string;
  metaThemeColor: string;
}[] = [
  {
    id: 'dark',
    label: 'الداكن (الأصلي)',
    shortLabel: 'داكن',
    description: 'كحلي ليلي عميق مع لمسات ذهبية مريحة للتركيز الطويل',
    swatchBg: '#101D29',
    swatchCard: '#182B3A',
    swatchAccent: '#C29A50',
    metaThemeColor: '#101D29',
  },
  {
    id: 'light',
    label: 'الأبيض (النهاري)',
    shortLabel: 'أبيض',
    description: 'خلفية بيضاء صافية عالية التباين لقراءة نهارية واضحة',
    swatchBg: '#F5F6F8',
    swatchCard: '#FFFFFF',
    swatchAccent: '#9A742B',
    metaThemeColor: '#F5F6F8',
  },
  {
    id: 'gray',
    label: 'الرمادي (المتوازن)',
    shortLabel: 'رمادي',
    description: 'درجات رمادية هادئة تقلل إجهاد العين في مختلف الإضاءات',
    swatchBg: '#2A2E34',
    swatchCard: '#343941',
    swatchAccent: '#CCA55A',
    metaThemeColor: '#2A2E34',
  },
];

function getInitialTheme(): AppTheme {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light' || saved === 'gray') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

export function applyThemeToDocument(theme: AppTheme) {
  if (typeof document === 'undefined') return;
  const el = document.documentElement;
  el.setAttribute('data-theme', theme);
  el.classList.toggle('dark', theme === 'dark');

  const meta = THEME_OPTIONS.find((opt) => opt.id === theme);
  if (meta) {
    let themeMeta = document.querySelector('meta[name="theme-color"]');
    if (!themeMeta) {
      themeMeta = document.createElement('meta');
      themeMeta.setAttribute('name', 'theme-color');
      document.head.appendChild(themeMeta);
    }
    themeMeta.setAttribute('content', meta.metaThemeColor);

    const appleBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (appleBar) {
      appleBar.setAttribute('content', theme === 'light' ? 'default' : 'black-translucent');
    }
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState<AppTheme>(() => getInitialTheme());

  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const setTheme = (nextTheme: AppTheme) => {
    setThemeState(nextTheme);
  };

  const cycleTheme = () => {
    const order: AppTheme[] = ['dark', 'light', 'gray'];
    const idx = order.indexOf(theme);
    setThemeState(order[(idx + 1) % order.length]);
  };

  return {
    theme,
    setTheme,
    cycleTheme,
    themeOptions: THEME_OPTIONS,
  };
}

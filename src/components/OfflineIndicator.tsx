import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 md:bottom-5 right-4 z-50 flex items-center gap-2 rounded-xl bg-warn px-3.5 py-2 text-xs font-bold text-on-accent shadow-lg">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>وضع دون اتصال — يتم استخدام البيانات المحفوظة على جهازك</span>
    </div>
  );
};

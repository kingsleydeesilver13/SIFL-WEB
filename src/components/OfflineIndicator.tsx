import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-16 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-[#1C160C] px-3.5 py-2 text-xs font-medium text-amber-200 shadow-lg print:hidden"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#F59E0B]" />
      <span>Offline Mode — Cached Practice Questions Ready</span>
    </div>
  );
};

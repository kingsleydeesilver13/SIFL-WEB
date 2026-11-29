import React, { useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const NotificationBell: React.FC = () => {
  const { notifications, markNotificationRead } = useAuth();
  const [open, setOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#16181F] px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/5 cursor-pointer"
        aria-label="Open notifications"
      >
        <Bell className="h-4 w-4 text-[#F59E0B]" />
        <span>Notifications</span>
        {unreadCount > 0 && (
          <span className="font-mono-tabular font-bold text-[#F59E0B]">({unreadCount})</span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-white/10 bg-[#16181F] p-4 shadow-2xl z-40">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <h3 className="font-display text-sm font-semibold text-white">Realtime Updates</h3>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="mt-3 max-h-72 space-y-2.5 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="py-4 text-center text-xs text-zinc-500">No notifications yet.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-lg border p-3 text-xs ${
                    n.read
                      ? 'border-white/5 bg-[#111218] text-zinc-400'
                      : 'border-[#F59E0B]/30 bg-[#1C170E] text-zinc-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-white">{n.title}</p>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-[#F59E0B] hover:underline shrink-0 cursor-pointer"
                      >
                        <Check className="h-3 w-3" /> Read
                      </button>
                    )}
                  </div>
                  <p className="mt-1 leading-relaxed">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

'use client';

import { X, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';

export function CustomNotice() {
  const settings = useAppStore((state) => state.settings);
  const [isDismissed, setIsDismissed] = useState(false);

  // Reset dismissal if the notice text changes
  useEffect(() => {
    setIsDismissed(false);
  }, [settings?.custom_notice_text]);

  if (!settings || !settings.custom_notice_active || !settings.custom_notice_text) {
    return null;
  }

  if (isDismissed) {
    return null;
  }

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] w-full max-w-lg px-4 animate-in fade-in slide-in-from-top-4">
      <div className="bg-amber-400 text-amber-950 px-5 py-4 rounded-2xl shadow-2xl flex items-center gap-4 border border-amber-300 ring-4 ring-amber-400/20">
        <AlertCircle className="shrink-0 text-amber-900" size={24} />
        <div className="flex-1">
          <p className="text-base font-bold whitespace-pre-wrap leading-tight pr-2">
            {settings.custom_notice_text}
          </p>
        </div>
        <button
          onClick={() => setIsDismissed(true)}
          className="shrink-0 p-1.5 -mr-2 rounded-full text-amber-900/70 hover:text-amber-950 hover:bg-amber-500/50 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-900/20"
          aria-label="Close notification"
        >
          <X size={20} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}

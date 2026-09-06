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
    <div className="fixed bottom-4 left-4 z-50 animate-in fade-in slide-in-from-bottom-4">
      <div className="bg-gray-900 text-white px-4 py-3 rounded-2xl shadow-xl flex items-start gap-3 max-w-sm group border border-gray-800">
        <AlertCircle className="shrink-0 text-yellow-400 mt-0.5" size={20} />
        <div className="flex-1">
          <p className="text-sm font-medium whitespace-pre-wrap leading-relaxed pr-2">
            {settings.custom_notice_text}
          </p>
        </div>
        <button
          onClick={() => setIsDismissed(true)}
          className="shrink-0 p-1.5 -mr-1 -mt-1 rounded-full text-gray-400 hover:text-white hover:bg-gray-800 transition-colors focus:outline-none"
          aria-label="Close notification"
        >
          <X size={16} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}

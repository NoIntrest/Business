'use client';

import { Info, X } from 'lucide-react';
import { useState, useEffect } from 'react';

export function SBHNotice() {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Show the notice if it's getting close to or after 8:30 PM IST, or just show it always.
    // Let's just show it always to inform people ahead of time, or only show it in the evening.
    const checkTime = () => {
      const now = new Date();
      const istTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Kolkata"}));
      const hours = istTime.getHours();
      // Show notice between 6 PM (18:00) and 3 AM (03:00)
      if (hours >= 18 || hours < 4) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };
    
    checkTime();
    const interval = setInterval(checkTime, 60000);
    return () => clearInterval(interval);
  }, []);

  if (!isVisible || isDismissed) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-in fade-in slide-in-from-bottom-4">
      <div className="bg-blue-600 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 max-w-sm group">
        <Info className="shrink-0 animate-pulse" size={24} />
        <p className="text-sm font-medium pr-2">
          Orders to <span className="font-bold">SBH</span> are not accepted after <span className="font-bold">8:30 PM</span>. Please order before then!
        </p>
        <button
          onClick={() => setIsDismissed(true)}
          className="shrink-0 p-1.5 -mr-1 rounded-full text-blue-100 hover:text-white hover:bg-blue-700/50 transition-colors focus:outline-none"
          aria-label="Close notification"
        >
          <X size={16} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}

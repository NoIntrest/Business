'use client';

import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Settings } from '@/lib/mode';
import { Toaster } from 'react-hot-toast';

interface ProvidersProps {
  children: React.ReactNode;
  initialSettings: Settings | null;
}

export function Providers({ children, initialSettings }: ProvidersProps) {
  const { setSettings, updateMode, mode } = useAppStore();

  useEffect(() => {
    if (initialSettings) {
      setSettings(initialSettings);
    }
  }, [initialSettings, setSettings]);

  useEffect(() => {
    // Check and update the mode every minute (60000 ms)
    const interval = setInterval(() => {
      updateMode();
    }, 60000);

    return () => clearInterval(interval);
  }, [updateMode]);
  
  // Dynamic body class based on mode
  useEffect(() => {
    if (mode === 'midnight') {
      document.body.classList.add('dark');
      document.body.style.backgroundColor = '#111827'; // Tailwind gray-900
      document.body.style.color = '#f9fafb'; // Tailwind gray-50
    } else {
      document.body.classList.remove('dark');
      document.body.style.backgroundColor = '#fdfbf7'; // Warm white
      document.body.style.color = '#1f2937'; // Tailwind gray-800
    }
  }, [mode]);

  return (
    <>
      {children}
      <Toaster position="bottom-center" />
    </>
  );
}

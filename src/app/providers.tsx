'use client';

import { useEffect } from 'react';
import { registerServiceWorker } from '@/lib/register-sw';
import { SettingsProvider, useSettings } from '@/context/SettingsContext';

function DarkModeHandler({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();

  useEffect(() => {
    // Apply dark mode class to html element
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Register service worker for PWA
    registerServiceWorker();
  }, []);

  return (
    <SettingsProvider>
      <DarkModeHandler>
        <div className="h-full">{children}</div>
      </DarkModeHandler>
    </SettingsProvider>
  );
}

'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface AppSettings {
  editorFont: string;
  editorFontSize: number;
  autoSaveInterval: number;
  showWordCount: boolean;
  showReadingTime: boolean;
  showCharacterCount: boolean;
  focusModeEnabled: boolean;
  typewriterMode: boolean;
  spellcheck: boolean;
  darkMode: boolean;
  backupEnabled: boolean;
  // Sprint/Timer settings
  defaultSprintDuration: number; // in minutes
  defaultSprintGoal: number; // word goal
  // Preview settings
  defaultPreviewDevice: 'ipad' | 'kindle' | 'phone';
  defaultPreviewFont: string;
}

const DEFAULT_SETTINGS: AppSettings = {
  editorFont: 'Georgia',
  editorFontSize: 16,
  autoSaveInterval: 30,
  showWordCount: true,
  showReadingTime: true,
  showCharacterCount: false,
  focusModeEnabled: true,
  typewriterMode: false,
  spellcheck: true,
  darkMode: false,
  backupEnabled: true,
  // Sprint/Timer defaults
  defaultSprintDuration: 25,
  defaultSprintGoal: 500,
  // Preview defaults
  defaultPreviewDevice: 'ipad',
  defaultPreviewFont: 'Palatino',
};

interface SettingsContextType {
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  saveSettings: () => void;
}

const SettingsContext = createContext<SettingsContextType | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('slate-settings');
      if (stored) {
        const parsed = JSON.parse(stored);
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    }
    setIsLoaded(true);
  }, []);

  // Update settings
  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  // Save settings to localStorage
  const saveSettings = () => {
    try {
      localStorage.setItem('slate-settings', JSON.stringify(settings));
    } catch (err) {
      console.error('Failed to save settings:', err);
    }
  };

  // Auto-save settings when they change (after initial load)
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem('slate-settings', JSON.stringify(settings));
      } catch (err) {
        console.error('Failed to save settings:', err);
      }
    }
  }, [settings, isLoaded]);

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, saveSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}

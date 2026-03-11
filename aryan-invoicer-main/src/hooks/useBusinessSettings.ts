import { useState, useEffect } from 'react';

export interface BusinessSettings {
  name: string;
  tagline: string;
  address: string;
  mobile: string;
  logo: string | null;
}

const STORAGE_KEY = 'aryan-agriculture-business-settings';

const defaultSettings: BusinessSettings = {
  name: 'Aryan Agriculture Hardware & Electricals',
  tagline: 'Agriculture • Hardware • Electricals',
  address: 'Village Road, Near Bus Stand, District Center',
  mobile: '+91 98765 43210',
  logo: null,
};

export function useBusinessSettings() {
  const [settings, setSettings] = useState<BusinessSettings>(defaultSettings);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setSettings(JSON.parse(stored));
    }
  }, []);

  const updateSettings = (updates: Partial<BusinessSettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings));
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSettings));
  };

  return { settings, updateSettings, resetSettings };
}

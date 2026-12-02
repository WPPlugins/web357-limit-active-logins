import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api';
import { Meta, Settings } from './types';

interface SettingsState {
  settings: Settings | null;
  meta: Meta | null;
  error: string;
  save: (values: Partial<Settings>) => Promise<string>;
}

const Ctx = createContext<SettingsState | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getSettings()
      .then(({ data }) => {
        setSettings(data.settings);
        setMeta(data.meta);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  const save = useCallback(async (values: Partial<Settings>) => {
    const { data, message } = await api.saveSettings(values);
    setSettings(data.settings);
    setMeta(data.meta);
    return message;
  }, []);

  return <Ctx.Provider value={{ settings, meta, error, save }}>{children}</Ctx.Provider>;
}

export function useSettings(): SettingsState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useSettings outside SettingsProvider');
  return ctx;
}

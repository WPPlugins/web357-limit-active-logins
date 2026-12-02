import { useEffect, useState } from 'react';
import { ApiError } from './api';
import { useSettings } from './settings';
import { Settings } from './types';

/**
 * Local editable copy of some settings keys, with save + status message.
 */
export function useDraft<K extends keyof Settings>(keys: K[]) {
  const { settings, save } = useSettings();
  const pick = () => Object.fromEntries(keys.map((k) => [k, settings?.[k]])) as Pick<Settings, K>;
  const [draft, setDraft] = useState<Pick<Settings, K>>(pick);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Re-sync when the stored settings change (e.g. after saving).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setDraft(pick()), [settings]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(pick());

  const set = <T extends K>(key: T, value: Settings[T]) => setDraft((d) => ({ ...d, [key]: value }));

  const submit = async () => {
    setSaving(true);
    setStatus(null);
    try {
      setStatus({ type: 'success', text: await save(draft) });
    } catch (e) {
      setStatus({ type: 'error', text: e instanceof ApiError ? e.message : String(e) });
    } finally {
      setSaving(false);
    }
  };

  return { draft, set, submit, saving, dirty, status, clearStatus: () => setStatus(null) };
}

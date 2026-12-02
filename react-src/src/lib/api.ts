import { config } from './config';
import type { Meta, SessionList, Settings } from './types';

interface Envelope<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export class ApiError extends Error {}

async function call<T>(action: string, method: 'GET' | 'POST', params: Record<string, string | number> = {}, body?: unknown): Promise<{ data: T; message: string }> {
  const query = new URLSearchParams({ action: `web357_lal_${action}` });
  Object.entries(params).forEach(([k, v]) => query.set(k, String(v)));
  const res = await fetch(`${config.ajaxUrl}?${query.toString()}`, {
    method,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': config.nonce },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json: Envelope<T>;
  try {
    json = (await res.json()) as Envelope<T>;
  } catch {
    throw new ApiError(`Request failed (${res.status}).`);
  }
  if (!json.success || json.data === undefined) {
    throw new ApiError(json.message || `Request failed (${res.status}).`);
  }
  return { data: json.data, message: json.message ?? '' };
}

export const api = {
  getSettings: () => call<{ settings: Settings; meta: Meta }>('settings_get', 'GET'),
  saveSettings: (values: Partial<Settings>) => call<{ settings: Settings; meta: Meta }>('settings_save', 'POST', {}, values),
  listSessions: (params: { search?: string; role?: string; orderby?: string; order?: string; page?: number; per_page?: number }) =>
    call<SessionList>('sessions_list', 'GET', params as Record<string, string | number>),
  endSession: (userId: number, sessionId: string) => call<{ ended: number }>('sessions_endSession', 'POST', {}, { user_id: userId, session_id: sessionId }),
  endUser: (user: string) => call<{ ended: number }>('sessions_endUser', 'POST', {}, { user }),
  endAll: () => call<{ ended: number }>('sessions_endAll', 'POST', {}, {}),
};

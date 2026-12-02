export type LoginMode = 'block' | 'allow' | 'logout_all';
export type IpMode = 'direct' | 'cloudflare' | 'custom';

export interface Settings {
  max_active_logins: number;
  login_mode: LoginMode;
  idle_threshold_minutes: number;
  exempt_admins: boolean;
  ip_mode: IpMode;
  trusted_proxies: string;
  keep_data_on_uninstall: boolean;
}

/** Props of a Settings section body: the shared draft and its setter. */
export interface SectionProps<K extends keyof Settings> {
  draft: Pick<Settings, K>;
  set: <T extends K>(key: T, value: Settings[T]) => void;
}

export interface Meta {
  roles: { value: string; label: string }[];
  currentIp: string;
  remoteAddr: string;
  forwardingHeaderPresent: boolean;
}

export interface SessionRow {
  id: string;
  user_id: number;
  user_login: string;
  display_name: string;
  email: string;
  roles: string[];
  avatar: string;
  ip: string;
  browser: string;
  os: string;
  device: string;
  login: number;
  last_seen: number;
  expiration: number;
  is_current: boolean;
}

export interface SessionList {
  items: SessionRow[];
  total: number;
  users: number;
}

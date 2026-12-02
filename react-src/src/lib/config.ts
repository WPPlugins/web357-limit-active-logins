export interface LalConfig {
  ajaxUrl: string;
  nonce: string;
  version: string;
  profileUrl: string;
  /** URL (with trailing slash) of the plugin's public/images folder. */
  imagesUrl: string;
}

declare global {
  interface Window {
    web357LimitActiveLogins?: LalConfig;
  }
}

/** Localized by AdminPageHook::renderPluginPage(); the app only runs on that page. */
export const config: LalConfig = window.web357LimitActiveLogins as LalConfig;


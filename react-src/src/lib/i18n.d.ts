declare module '@wordpress/i18n' {
  export function __(text: string, domain: string): string;
  export function _n(single: string, plural: string, n: number, domain: string): string;
  export function sprintf(format: string, ...args: Array<string | number>): string;
}

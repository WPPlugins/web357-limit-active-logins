// Design tokens mirror Cookie Consent Manager's admin (cpnb-backend-react-app); values live in src/index.css.
const token = (name) => `hsl(var(--${name}) / <alpha-value>)`;
const pair = (name) => ({ DEFAULT: token(name), foreground: token(`${name}-foreground`) });

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{ts,tsx}'],
  prefix: 'lal-',
  // Scope every utility to the app root and leave wp-admin's own styles alone.
  important: '#web357-lal-root',
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        border: token('border'),
        input: token('input'),
        ring: token('ring'),
        background: token('background'),
        foreground: token('foreground'),
        card: pair('card'),
        primary: pair('primary'),
        secondary: pair('secondary'),
        'sub-sidebar': token('sub-sidebar'),
        muted: pair('muted'),
        accent: pair('accent'),
        destructive: pair('destructive'),
        success: pair('success'),
        warning: pair('warning'),
        nav: { DEFAULT: token('nav-bg'), foreground: token('nav-foreground'), hover: token('nav-hover') },
      },
      borderRadius: { lg: 'var(--radius)', md: 'calc(var(--radius) - 2px)', sm: 'calc(var(--radius) - 4px)' },
      boxShadow: { card: 'var(--card-shadow)' },
    },
  },
};

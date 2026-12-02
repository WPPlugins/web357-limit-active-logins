# Limit Active Logins admin app: source

This folder holds the complete, unminified source of the React/TypeScript admin screen of the **Limit Active Logins** plugin.
The compiled files that the plugin loads are `public/js/lal-admin.js` and `public/css/lal-admin.css`.

React itself is not bundled. WordPress provides it (script handles `react`, `react-dom` and `react-jsx-runtime`), and `@wordpress/i18n` is the `wp.i18n` global.

## Build

Requires Node.js 18 or newer.

1. `cd react-src`
2. `npm install`
3. `npm run build`

The build writes `../public/js/lal-admin.js` and `../public/css/lal-admin.css`. The bundle is not minified.

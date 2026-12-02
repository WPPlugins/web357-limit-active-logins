import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// Builds a classic (IIFE) script for wp_enqueue_script(): `@wordpress/i18n` is the `wp.i18n`
// global (script dependency `wp-i18n`) so wp_set_script_translations() works. The bundle is not
// minified: WordPress.org requires reviewable source, `__('…', 'domain')` calls must survive for
// `wp i18n make-pot`, and `translators:` comments must be kept (same approach as Cookie Consent Manager).
export default defineConfig({
  plugins: [react()],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: path.resolve(__dirname, '../public'),
    emptyOutDir: false,
    minify: false,
    cssMinify: false,
    copyPublicDir: false,
    cssCodeSplit: false,
    lib: {
      entry: path.resolve(__dirname, 'src/main.tsx'),
      formats: ['iife'],
      name: 'web357LalAdmin',
      fileName: () => 'js/lal-admin.js',
    },
    rollupOptions: {
      // React is not bundled: WordPress provides it (script handles react, react-dom, react-jsx-runtime; WordPress 6.6+).
      external: ['@wordpress/i18n', 'react', 'react-dom', 'react-dom/client', 'react/jsx-runtime'],
      output: {
        globals: {
          '@wordpress/i18n': 'wp.i18n',
          react: 'React',
          'react-dom': 'ReactDOM',
          'react-dom/client': 'ReactDOM',
          'react/jsx-runtime': 'ReactJSXRuntime',
        },
        assetFileNames: 'css/lal-admin.css',
      },
    },
  },
});

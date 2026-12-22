import { defineConfig } from 'astro/config';

// sf dev runs the app on another port. A published Space serves both from one address.
const localApp = process.env.SPACE_URL;

// A single-page party invite — fully static, no SSR, no adapters.
export default defineConfig({
  site: 'https://mias-30th.spacefast.app',
  compressHTML: true,
  vite: {
    server: {
      proxy: localApp ? { '/wp-json': { target: localApp, changeOrigin: true } } : {},
    },
  },
});

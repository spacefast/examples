import { defineConfig } from 'astro/config';

// sf dev runs the app on another port. A published Space serves both from one address.
const localApp = process.env.SPACE_URL;

// A static, single-page conference site — no SSR, no adapters,
// nothing to run at request time beyond `astro build`.
export default defineConfig({
  site: 'https://devhorizon-2026.spacefast.app',
  compressHTML: true,
  vite: {
    server: {
      proxy: localApp ? { '/wp-json': { target: localApp, changeOrigin: true } } : {},
    },
  },
});

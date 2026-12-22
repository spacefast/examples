import { defineConfig } from 'astro/config';

// sf dev runs the app on another port. A published Space serves both from one address.
const localApp = process.env.SPACE_URL;

// A static, single-page marketing site — no SSR, no adapters.
// Everything is rendered at `astro build` time into plain HTML/CSS.
export default defineConfig({
  site: 'https://tideline.spacefast.app',
  compressHTML: true,
  vite: {
    server: {
      proxy: localApp ? { '/wp-json': { target: localApp, changeOrigin: true } } : {},
    },
  },
});

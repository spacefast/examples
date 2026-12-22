import { defineConfig } from 'astro/config';

// sf dev runs the app on another port. A published Space serves both from one address.
const localApp = process.env.SPACE_URL;

// An image-first photography portfolio — fully static, no SSR or adapters.
// `astro build` emits a plain dist/ you can publish anywhere.
export default defineConfig({
  site: 'https://eliot-vance-photography.spacefast.app',
  // Pages go in public/, next to the server code that scripts/stage-app.mjs adds.
  outDir: 'dist/public',
  compressHTML: true,
  vite: {
    server: {
      proxy: localApp ? { '/wp-json': { target: localApp, changeOrigin: true } } : {},
    },
  },
});

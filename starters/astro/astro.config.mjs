import { defineConfig } from "astro/config";

// sf dev runs the app on another port. A published Space serves both from one address.
const localApp = process.env.SPACE_URL;

export default defineConfig({
  vite: {
    server: {
      proxy: localApp ? { "/wp-json": { target: localApp, changeOrigin: true } } : {},
    },
  },
});

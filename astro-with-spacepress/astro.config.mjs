import { defineConfig } from "astro/config";

// sf dev starts WordPress on another port. In a Space, /wp-json is already local.
const localSite = process.env.SPACE_URL;
export default defineConfig({
  vite: {
    server: {
      proxy: localSite ? { "/wp-json": { target: localSite, changeOrigin: true } } : {},
    },
  },
});

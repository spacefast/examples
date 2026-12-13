import preact from "@astrojs/preact";
import { spacefastAstro } from "@spacefast/astro";
import { defineConfig } from "astro/config";

// sf dev starts WordPress on another port. In a Space the SDK uses the site's origin.
const localSite = process.env.SPACE_URL;
export default defineConfig({
  integrations: [preact(), spacefastAstro({ redirects: ["/schedule /#program 302"] })],
  vite: {
    server: {
      proxy: localSite ? { "/wp-json": { target: localSite, changeOrigin: true } } : {},
    },
  },
});

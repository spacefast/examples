import preact from "@astrojs/preact";
import { spacefastAstro } from "@spacefast/astro";
import { defineConfig } from "astro/config";

// sf dev starts the app on another port. In a Space the pages and the app share one address.
const localApp = process.env.SPACE_URL;

export default defineConfig({
  site: "https://astro-zero.view.fast",
  compressHTML: true,
  integrations: [
    preact(),
    // These rules are merged with the _headers file and written into dist/.
    spacefastAstro({
      redirects: [
        "/latest  /posts/static-isnt-the-opposite-of-alive  302",
        "/comments  /posts/your-comment-section-is-a-database  301",
      ],
    }),
  ],
  vite: {
    server: {
      proxy: localApp ? { "/wp-json": { target: localApp, changeOrigin: true } } : {},
    },
  },
});

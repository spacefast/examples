import { defineConfig } from "vite";

export default defineConfig({
  // static/assets/fox.glb is served at /assets/fox.glb. The name is not
  // "public": `sf dev` 0.19 stops when an app with sp/ has a public folder.
  publicDir: "static",
  build: {
    // three.js is one large file by nature. It is cached after the first visit.
    chunkSizeWarningLimit: 1200,
  },
});

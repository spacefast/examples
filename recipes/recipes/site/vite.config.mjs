import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// sf dev runs the app on another port. A published Space serves both from one address.
const localApp = process.env.SPACE_URL;

// Relative base so the built site works from any path on Spacefast.
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: {
    proxy: localApp ? { "/wp-json": { target: localApp, changeOrigin: true } } : {},
  },
});

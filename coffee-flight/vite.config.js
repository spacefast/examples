import { spacefast } from "@spacefast/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
  esbuild: { jsx: "automatic", jsxImportSource: "preact" },
  plugins: [spacefast({ mode: "spa", spa: { paths: ["/flight/*"] } })],
});

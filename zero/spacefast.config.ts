import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "Comments",
  fallback: "/index.html",
  access: "public",
  runtime: {
    kind: "zero",
    server: "server/index.ts",
    client: "client/index.tsx",
  },
});

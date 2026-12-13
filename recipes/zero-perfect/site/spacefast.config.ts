import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "Zero Perfect",
  access: "public",
  runtime: {
    kind: "zero",
    server: "server/index.ts",
    client: "client/index.tsx",
  },
});

import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "Workshop updates",
  app: {
    name: "workshop-updates",
    permalinks: {
      changes: "/changelog/[slug]",
      topics: "/changelog/tags/[slug]",
    },
  },
});

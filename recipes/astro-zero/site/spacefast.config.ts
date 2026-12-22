import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "Marginalia",
  cleanUrls: true,
  listing: false,
  meta: {
    title: "Marginalia",
    description:
      "Static pages, living margins. Essays about the web, with a comment section that is actually alive.",
  },
  app: { name: "marginalia" },
});

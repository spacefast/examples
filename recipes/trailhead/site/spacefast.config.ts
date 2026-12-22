import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "Trailhead",
  // The exported 404 page, wired up explicitly.
  fallback: { path: "/404.html", status: 404 },
  meta: {
    title: "Trailhead, six walks worth the drive",
    description:
      "Field guide to six trails with distances, elevation profiles, permit rules, and trailhead notes.",
    favicon: "/favicon.svg",
  },
});

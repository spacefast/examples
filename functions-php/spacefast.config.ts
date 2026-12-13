import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "Functions Lab",
  cleanUrls: true,
  listing: false,
  meta: {
    title: "Functions Lab",
    description: "Three PHP routes ported to JavaScript beside a static site.",
  },
  headers: [
    {
      source: "/*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
});

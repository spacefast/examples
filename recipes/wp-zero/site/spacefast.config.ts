import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "Broadsheet",

  // Articles are files (`posts/the-slug.html`) but read as URLs (`/posts/the-slug`).
  cleanUrls: true,


  meta: {
    title: "Broadsheet",
    description: "Dispatches from the open web, with live reactions and search.",
  },

  theme: {
    name: "Broadsheet",
    accent: "#d9410b",
    background: "#faf7f2",
    font: "Iowan Old Style, Palatino, Georgia, serif",
  },

  // Runs the server code in sp/ beside the static pages.
  app: { name: "broadsheet" },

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

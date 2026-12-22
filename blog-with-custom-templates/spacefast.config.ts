import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "The Margins",
  cleanUrls: true,
  listing: false,
  access: "public",
  meta: {
    title: "The Margins",
    description: "Essays about the small decisions that shape useful software.",
  },
  theme: {
    name: "The Margins",
    accent: "#2456a6",
    background: "#ffffff",
    font: "Alegreya Sans, system-ui, sans-serif",
  },
  redirects: [{ source: "/latest", destination: "/posts/the-useful-edge.html", status: 302 }],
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

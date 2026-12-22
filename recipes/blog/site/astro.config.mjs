import { defineConfig } from 'astro/config';

// Margins: a static writing/dev blog. Markdown content collections, Shiki
// code highlighting, an RSS feed. Nothing runs at request time beyond
// `astro build`; the output in dist/ is plain HTML, CSS, and a sprinkle of JS.
export default defineConfig({
  site: 'https://margins.spacefast.app',
  compressHTML: true,
  markdown: {
    shikiConfig: {
      // Both palettes ship as CSS variables, so code follows the page theme.
      themes: {
        light: 'github-light-high-contrast',
        dark: 'github-dark-high-contrast',
      },
      wrap: false,
    },
  },
});

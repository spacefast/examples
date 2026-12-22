import { defineConfig } from 'astro/config';

// A fully static, multi-page documentation site. Code blocks are
// syntax-highlighted at build time with Shiki. Only the overview's live query,
// the search box and a few controls run in the browser.
export default defineConfig({
  site: 'https://docs.view.fast',
  compressHTML: true,
});

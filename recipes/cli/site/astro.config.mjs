import { defineConfig } from 'astro/config';

// A static, single-page open-source tool landing page — no SSR, no adapters.
// Code samples are syntax-highlighted at build time with Astro's Shiki; the
// only things that run in the browser are the copy button and the migration replay.
export default defineConfig({
  site: 'https://cli.view.fast',
  compressHTML: true,
});

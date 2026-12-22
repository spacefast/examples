import { defineConfig } from 'astro/config';

// A long-form, chart-heavy annual survey report — fully static, no SSR or adapters.
// The crowd charts are drawn on canvas by one small script, so `astro build` emits a plain dist/
// you can publish anywhere with no charting library.
export default defineConfig({
  site: 'https://state-of-indie-web-2025.spacefast.app',
  compressHTML: true,
});

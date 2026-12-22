# Trailhead: Next.js static export on Spacefast

A guide to six real trails whose index is their elevation profiles, drawn to one
height scale, and a generated page for each trail. It is also the example for a
**Next.js static export**: `output: "export"`, `generateStaticParams`, Site
Accelerator images, and `_redirects` / `_headers` shipped as files.

**Live:** <https://trailhead.view.fast/>

## Build and publish

```bash
cd site
npm ci
npm run build          # → site/out/
sf publish --wait
```

`npm run build` writes `site/out/` with a root `index.html`, a directory per
route, `404.html`, and the routing files (`_redirects` and `_headers`) copied from `public/`.
Build from the project root to include the Space configuration.

> **For CI:** the publish directory is `site/out`, not `site/dist` or
> `site/build`. Next's static export target is hard-coded to `out`.

## What it exercises

| Platform feature | Where |
| --- | --- |
| `output: "export"` + `trailingSlash: true` | `site/next.config.ts` |
| `generateStaticParams` for per-trail routes | `site/app/trails/[slug]/page.tsx` |
| `@spacefast/image` Next loader → `i0.wp.com` | `site/next.config.ts`, `site/lib/spacefast-image-loader.ts` |
| `siteAcceleratorUrl()` for OG cards | `site/app/layout.tsx`, `site/app/trails/[slug]/page.tsx` |
| `_redirects` (four 301s) | `site/public/_redirects` |
| `_headers` (security + immutable asset cache) | `site/public/_headers` |
| `spacefast.config.ts` name, meta, 404 fallback | `site/spacefast.config.ts` |

Every `next/image` source is an **absolute** `https://images.unsplash.com/...`
URL, which is what makes the loader do anything — relative `public/` paths pass
through untouched. The built HTML proves it:

```
$ grep -o 'https://i0.wp.com[^" ]*' out/trails/laugavegur/index.html | head -1
https://i0.wp.com/images.unsplash.com/photo-1726533870778-8be51bf99bb1?quality=80&strip=all&w=640
```

(That's the first entry of the `srcSet`; the full set runs 640w to 3840w, and the
OG card is a `resize=1200,630` crop from the same helper.)

[Next.js configuration](site/next.config.ts) imports
`spacefastNextImageConfig` from `@spacefast/image/next`. Next resolves
`loaderFile` from the project root, so the [local file](site/lib/spacefast-image-loader.ts)
re-exports the package loader.

## Implementation notes

- **One data file.** `site/data/trails.ts` holds all six trails; the index, the
  detail pages, `generateStaticParams`, and the OG cards all read from it.
- **Numbers are stored once.** Distances and elevations are canonical metric
  numbers; `site/lib/units.ts` renders `"5.4 mi / 8.7 km"` from them, so the two
  unit systems cannot drift apart.
- **Profiles come from the data.** Each trail lists published heights at named
  points, plus a few unnamed points that shape the line between them.
  `site/components/profile.tsx` draws them as SVG at build time with one height
  scale and a contour every 100 m. Each leg of a route reuses the same profile
  with its own stretch filled in.
- **No CSS framework.** `app/globals.css` is one hand-written stylesheet. Vollkorn
  and Cabin Condensed load from Google Fonts in the browser, so the build fetches
  nothing.
- **No client JavaScript of our own.** Every page is server-rendered at build
  time; the only script in the HTML is the shared Spacefast badge, rendered as a
  plain `<script>` in the root layout. `next/script` would have injected it at
  runtime and left it out of the export.
- **Photos live on the trail pages.** The index is drawings only. Each photo has a
  fixed `aspect-ratio`, so nothing shifts as it loads.
- **Photo credits name Unsplash, not photographers.** Unsplash doesn't require
  attribution and the photographer for a bare `images.unsplash.com/photo-…` URL
  can't be verified from the URL alone. Crediting the source is honest;
  guessing names is not.

## Content

Six real trails: Angels Landing (Zion), Chain Lakes Loop (Mt Baker), Plain of
Six Glaciers (Banff), the Tongariro Alpine Crossing, the Tre Cime di Lavaredo
loop, and Iceland's Laugavegur. Distances, elevation gain, high points, seasons,
and permit systems are the published figures from the land managers. Conditions
and permit rules change — the footer says so.

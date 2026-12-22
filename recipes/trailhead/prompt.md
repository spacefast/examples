Build me a **hiking trail guide** as a **Next.js static export** — an index of trails drawn as elevation profiles plus a generated page for each one, and no server anywhere in the request path. `next build` writes flat HTML to `out/`, and Spacefast serves it.

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What should the guide be called, and what do the trails have in common — a region, a season, a kind of walking?
2. Which trails should it cover (4-6 is right)? If you have distances, elevation gain, and season notes, give them to me; otherwise research real trails and use their real numbers.
3. Which map should the colors come from (topographic, nautical, ski), and do you have brand colors to fit in?
4. Miles and feet, or kilometres and metres? And do any of these need a permit, a booking, or a shuttle I should call out?

**Then build a complete, polished, responsive site with:**

- A **trail index** at `/` made of **elevation profiles**: one full-width row per trail, least climbing first, with its name, place, profile, distance, elevation gain, time, difficulty and season. Use the same height scale for every profile and a contour line every 100 m, so a bigger walk is a bigger drawing. Name the high point. The whole row links to the trail. No hero photo and no cards.
- A **page per trail** at `/trails/<slug>/`, generated with `generateStaticParams` from a single typed data file. Open with the profile and every named point on it, then an at-a-glance row (distance, elevation gain, high point, time, shape, difficulty), a wide photo, and what the walk is like. Break the route into named legs, each with the profile repeated small and that leg's stretch filled in. Then permits and access, and an honest "know before you go" list: the parts that bite people, not marketing.
- **Links to the walks with less and more climbing** at the end of each page.
- A **custom 404** that links back to the index, with a trail line that breaks off.
- A footer that says conditions change, credits the photo source, and says the line between known heights is simplified.

**Design & content notes:**

- Real trails, real numbers. Research distances, elevation gain, permit systems, when the road or hut season opens, and the height of each named point on the route. If a trail has a lottery or a shuttle or a river crossing, say so. Never "lorem ipsum", never invented statistics.
- Look like a topographic map: pale sky blue, map green land, contour brown, dark forest ink, on white. Vollkorn for headings and Cabin Condensed for everything else, loaded from Google Fonts in the browser.
- Draw the profiles as SVG at build time from the heights in the data file, eased so the line never rises above a known point. Give each one a text alternative with its distance, climb and high point.
- Use real photos from Unsplash on the trail pages via **absolute** `https://images.unsplash.com/...` URLs. Look at each one first, and write `alt` text for what's actually in the frame.
- Keep it accessible: semantic landmarks, a skip link, visible focus states, real heading order, contrast that passes, and no text baked into images.

**Platform specifics — these are the point of the build:**

1. **Static export.** In `next.config.ts` set `output: "export"` and `trailingSlash: true`. `next build` writes `out/` with a root `index.html` and a directory per route. No API routes, no middleware, no `getServerSideProps`, no ISR.
2. **Accelerated images.** Install `@spacefast/image` and wire its Next loader so every remote photo is resized and re-encoded through the Site Accelerator instead of shipping a 4 MB original:

   ```ts
   // next.config.ts
   import type { NextConfig } from "next";
   import { spacefastNextImageConfig } from "@spacefast/image/next";

   const nextConfig: NextConfig = {
     output: "export",
     trailingSlash: true,
     images: {
       ...spacefastNextImageConfig,
       loaderFile: "./lib/spacefast-image-loader.ts",
     },
   };

   export default nextConfig;
   ```

   ```ts
   // lib/spacefast-image-loader.ts
   export { default } from "@spacefast/image/next-loader";
   ```

   Keep the loader in that local file so Next can resolve it relative to the project root.

   Then use `next/image` normally with absolute URLs, `width`/`height`, `sizes`, and `priority` on the first photo. Only absolute URLs get accelerated — files in `public/` pass through untouched. When the build finishes, grep the HTML: the `src` and `srcset` values should be `https://i0.wp.com/...?quality=…&w=…` URLs.
3. **Routing rules as files.** Put `_redirects` and `_headers` in `public/` so they land at the root of `out/`. Give me at least one real 301 (an index path or a legacy URL shape that should not 404) and a sensible security-header block — `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, plus a long immutable `Cache-Control` on the hashed `/_next/static/*` assets.
4. Optionally add a small `spacefast.config.ts` with the space `name` and `meta` (title, description, image) so link previews look right.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="trailhead"></script>
```

Put it in the root layout so every generated page gets it, and confirm it's in the built HTML — not injected by a client-side script tag helper, which would leave it out of the export.

**Publish the finished site to Spacefast**

Run the commands from the project root so Spacefast includes
`spacefast.config.ts`. Check the local export for `out/index.html`,
`out/_redirects` and `out/_headers` before publishing.

```sh
npx --yes spacefast@0.19.0 build
npx --yes spacefast@0.19.0 publish --wait
```

Give me the published URL. If I'm not signed in, the CLI starts a temporary
account. Its Spaces are private and expire, so tell me to run
`npx --yes spacefast@0.19.0 open --dashboard` and add my email before I share
the link. Keep `.spacefast/` out of Git.

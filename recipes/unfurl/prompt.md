Build me a **link preview inspector** as a **Next.js app that runs on a server** — I paste any URL, the server fetches that page, parses its OpenGraph and Twitter-card metadata, and shows the card as Slack, Discord, iMessage and X would, side by side. This one genuinely needs a server: a browser can't fetch a cross-origin page and read its `<head>`, so no amount of client JavaScript can fake it.

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What should the tool be called (the name in the header and the browser tab)?
2. Which apps should the preview cover? (default: Slack, Discord, iMessage and X)
3. Which three example URLs should the landing page offer as one-click demos?
4. Should the result page expose the raw JSON from the API under the cards, or keep it clean?

**Then build a complete, polished, responsive app with:**

- A **static landing page** at `/`: a short heading beside one big "paste a URL" form that submits with `method="get"` to the result page, the example links from my answers, and the site's own link already shown in all four apps. No data fetching here, so this page is prerendered and serves straight off disk.
- A **Route Handler** at `app/api/unfurl/route.ts` — `GET /api/unfurl?url=…` returns normalized JSON: `{ url, finalUrl, siteName, title, description, image, imageAlt, favicon, themeColor, type, canonical, twitterCard, sources, fetchedAt }`, where `sources` names the tag each of title, description and image was read from. It fetches the target page server-side, reads only the `<head>`, and prefers `og:*`, then `twitter:*`, then plain `<meta name="description">` / `<title>`. Resolve relative `og:image` and favicon URLs against the final URL.
- **Harden that handler against SSRF — this is the part that separates a demo from a real service:**
  - allow only `http:` and `https:`; reject everything else (`file:`, `data:`, `ftp:`, …),
  - reject `localhost`, `*.local`, `*.internal`, bare single-label hostnames, and any IP literal in a private, loopback, link-local, or carrier-grade-NAT range (v4 and v6, including IPv4-mapped v6),
  - resolve the hostname and check **every** returned address against the same rules where DNS resolution is available,
  - follow redirects **manually**, capped at 3 hops, re-running the address checks on each hop, so a public URL can't bounce you into `169.254.169.254`,
  - cap the response body (512 KB is plenty — metadata lives in the `<head>`) and stop reading once `</head>` arrives,
  - set an 8-second timeout with `AbortSignal.timeout`, and send an honest descriptive `User-Agent` that identifies the tool.
- A **server-rendered result page** at `/u?url=…` that does the unfurl during the request and renders the card in the HTML — view-source should show the title and description, not an empty shell. This is the page that proves per-request rendering.
- **Four previews side by side**, one full-height strip per app on that app's own background, each in its own shape: Slack's bar and attachment, Discord's embed with the page's theme color, the iMessage bubble, and X's large image card or small `summary` card. Show what each app does when a field is missing, including an image that fails to load in the browser.
- **Badges for missing tags** next to the heading (`No og:image`, `No og:description`, `Fallback to <title>`), then the final URL, a table of what was read and from which tag, a "Copy JSON URL" button and the raw JSON in a `<details>`.
- **Real error states**, each with its own message — malformed URL, blocked address, timeout, upstream error status, and "the page loaded but has no metadata at all" (still show the domain and title if there is one). Keep the form filled in so the address can be fixed. Never a bare stack trace, never a blank card. While a page is being fetched, say which site.
- A **`middleware.ts`** that does two small real jobs: normalize a bare-domain `url` param (someone pastes `github.com`, you redirect to `?url=https://github.com`) and stamp security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`) on responses.

**Design & content notes:**

- Light grey page, black type in Lexend, and no accent color of its own: the only color comes from the four apps and the page being checked. Inside the strips use the apps' system fonts. Use a mono face for tag names and JSON.
- Real content only — the examples must be live URLs that actually unfurl, never "lorem ipsum".
- Keep it accessible: a labelled input, a skip link, `aria-live` on the result region, visible focus states, `alt` text driven by `og:image:alt`, and contrast that passes AA.
- Responsive down to a phone: the strips go two by two and then stack, images keep their aspect ratio, long URLs wrap instead of overflowing.

**Runtime rules that make this build work on Spacefast — get these wrong and the publish fails:**

- **No `output: "export"`** in `next.config.ts`. That's the static-export path; you need the server.
- **No `export const runtime = "edge"`** anywhere. The adapter uses the Node.js runtime.
- **Don't install an adapter and don't write `open-next.config.ts`.** Spacefast builds the app with a pinned OpenNext Cloudflare adapter at publish time. Keep the project a plain Next.js app.

**Add this exact line right before `</body>` in the root layout so the app carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="unfurl"></script>
```

**Check the app and publish it with the Spacefast CLI**

From the project root, run `npx --yes spacefast@0.19.0 build`. Confirm that
Spacefast detected Next.js and packaged the server alongside the static pages.
Run `npx --yes spacefast@0.19.0 publish --wait` in the same directory. Keep
`.spacefast/` out of Git and leave access at its default.

Share the URL and any claim instructions privately. Unclaimed Spaces restrict
outbound requests. Once claimed, check a public article in the inspector and
compare its JSON with the preview. Report any access limits you encounter.

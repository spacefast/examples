# Unfurl: link preview inspector

[Open the live site](https://unfurl.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Funfurl) or [start from the prompt](./prompt.md).

Paste a URL and see its card as Slack, Discord, iMessage and X draw it, side by
side. The server fetches the page, parses its OpenGraph and Twitter-card metadata,
and says which tags are missing. The four cards follow each app's layout but are
approximations; the apps change theirs without notice.

[Try the recipe](./prompt.md) or run the app locally.

This is the repo's first **Functions runtime** example. It exists because
unfurling genuinely cannot be faked client-side: a browser can't fetch a
cross-origin page and read its `<head>`, because CORS stops it, so the work has
to happen on a server. One small app exercises a Route Handler, per-request SSR,
middleware, and the static-first/worker-miss split at once.

## What runs where

| Path | Rendering | Served by |
| --- | --- | --- |
| `/` | Prerendered at build time | Disk. The worker never wakes. |
| `/u?url=…` | SSR, per request | Worker |
| `/api/unfurl?url=…` | Route Handler | Worker |
| `middleware.ts` | Every non-asset request | Worker |
| `/_next/static/*` | Build output | Disk |

`next build` confirms the split:

```
Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/unfurl
└ ƒ /u

ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

## Key files

| File | What it holds |
| --- | --- |
| [`site/lib/guard.ts`](./site/lib/guard.ts) | SSRF defense: scheme allowlist, private/loopback/link-local/CGNAT blocking for v4 and v6 (including IPv4-mapped), DNS resolution checks, bare-domain normalization. |
| [`site/lib/unfurl.ts`](./site/lib/unfurl.ts) | The fetch itself: manual redirect walk (3 hops, every hop re-vetted), 512 KB body cap read off the stream, 8 s timeout, content-type check. |
| [`site/lib/parse.ts`](./site/lib/parse.ts) | Dependency-free `<head>` scanner. `og:*` → `twitter:*` → plain HTML, entity decoding, relative-URL resolution, best-icon selection. |
| [`site/app/api/unfurl/route.ts`](./site/app/api/unfurl/route.ts) | `GET /api/unfurl?url=…` → normalized JSON, or `{ error: { code, message } }`. |
| [`site/app/u/page.tsx`](./site/app/u/page.tsx) | The SSR page: the four cards, badges for missing tags, the tag each field came from, and the raw JSON. |
| [`site/components/Previews.tsx`](./site/components/Previews.tsx) | The four app cards, rendered on the server. |
| [`site/lib/site.ts`](./site/lib/site.ts) | This site's own title, description and image. The landing page shows them as its first preview. |
| [`site/app/page.tsx`](./site/app/page.tsx) | The static landing page. No data fetching, so Next prerenders it. |
| [`site/middleware.ts`](./site/middleware.ts) | Normalizes a bare-domain `url` param with a 308, stamps security headers. |
| [`site/spacefast.config.ts`](./site/spacefast.config.ts) | Names the Space. The CLI detects the server from the Next.js build. |

## Run locally

Use Node.js 24 and run these commands from the recipe directory.

```sh
cd site
npm ci
npm run dev
```

Open the printed address. Try a public article with an Open Graph image.
Compare its server-rendered preview with the JSON response.

## Check the build

```sh
npx --yes spacefast@0.17.0 build
npx --yes spacefast@0.17.0 check
```

Build from `site/` to include [spacefast.config.ts](site/spacefast.config.ts).
Spacefast runs Next.js with its adapter and packages the static pages and
Worker in one version. Keep `next build` as the build script. The CLI supplies
the adapter and chooses the bundler. An export would lose the dynamic preview
and the route handler.

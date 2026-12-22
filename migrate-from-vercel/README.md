# Migrate from Vercel

[Open the live site](https://vercel-migration.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fvercel-migration).

Use this example to keep [`vercel.json`](./vercel.json) while moving a static
site with redirects, a health endpoint, and a scheduled task. For a Next.js
server with dynamic pages, use the [Next.js example](../nextjs/) instead.

Run these commands from this directory with Node.js 24, npm, and the
[Spacefast CLI](https://spacefast.com/docs/cli/).

```sh
sf build --dry-run --json
sf build
sf check dist
sf routing inspect --routing dist --url /journal --url /health --url /assets/style.css
```

The plan should detect `vercel`. The CLI reads `buildCommand` and
`outputDirectory`, runs [the build](./build.mjs), and writes the imported
rules into `dist/`.

| File | Expected result |
| --- | --- |
| `_redirects` | `/journal` redirects to `/notes` with HTTP 308. `/health` rewrites internally to `/api/status`. |
| `_headers` | The stylesheet receives a browser `Cache-Control` header. |
| Generated Space configuration | The imported cron requests `0 9 * * 1` for `/api/digest`. Spacefast runs it weekly at a provider-selected time. |

The [status](./site/functions/api/status.ts) and [digest](./site/functions/api/digest.ts)
handlers share one Worker. After the build, run `sf dev --dir dist`
to call those paths directly. In this example, `sf dev` doesn’t apply the
imported rewrites or serve the static pages.

Run `sf publish` from this directory so the CLI reads `vercel.json` again.
Building only `site/` would miss the imported rules. Clean URLs are on by
default. Set a trailing-slash redirect explicitly if you need one.
Review [Vercel migration limits](https://spacefast.com/docs/guides/migrate-from/vercel/)
before moving middleware, Vercel Functions, or image optimization.

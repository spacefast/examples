# Migrate from Cloudflare Pages

[Open the live site](https://pages-migration.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fpages-migration).

Choose this example for a static Pages site with Wrangler build settings
and existing routing files. You can keep deploying to Cloudflare during
the move. Run these commands from this directory with Node.js 24, npm, and the
[Spacefast CLI](https://spacefast.com/docs/cli/).

```sh
sf build --dry-run --json
sf build
sf routing inspect --routing dist --url /guide --url /assets/style.css
```

The plan should detect `cloudflare-pages`. Spacefast reads the build command
and `pages_build_output_dir` from [`wrangler.toml`](./wrangler.toml).
[`build.mjs`](./build.mjs) copies [`site/`](./site/) into `dist/`, including
[`_redirects`](./site/_redirects) and [`_headers`](./site/_headers).

Check that `/guide` redirects to `/field-guide` with HTTP 301 and the stylesheet
gets a browser `Cache-Control` header. Spacefast manages edge caching separately.
Run `sf publish` from the project directory when ready.

For a site with Pages Functions, Workers, KV, R2, or D1, plan a separate
port for the handlers and bindings. The [Cloudflare Pages migration guide](https://spacefast.com/docs/guides/migrate-from/cloudflare-pages/)
covers those steps and the DNS cutover.

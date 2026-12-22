# Migrate a full Netlify project

[Open the live site](https://netlify-migration.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fnetlify-migration).

Choose this example for a site that uses Netlify Functions, forms, or
scheduled jobs. Compare the [original handlers](./netlify/functions/) with
their [Spacefast ports](./spacefast/functions/) while keeping
[`netlify.toml`](./netlify.toml) available for the cutover.

## Check the port locally

Run these commands from this directory with Node.js 24, npm, and the
[Spacefast CLI](https://spacefast.com/docs/cli/). The first command should flag
Netlify Functions and Edge Functions for a manual port. The other commands
build and check the ported site without running Netlify plugins.

```sh
sf build --dry-run --json
node --test newsletter.test.mjs
npm run build
sf build dist --prebuilt
sf check dist
sf routing inspect --routing dist --url /api/newsletter --url /journal/index.html
```

[`build.mjs`](./build.mjs) copies [`site/`](./site/) and the translated
handlers to `dist/`. Check that `/api/newsletter` rewrites to `/newsletter`
and `/journal/index.html` redirects to `/dispatch/index.html` with HTTP 301.

For a local request, start `sf dev --dir dist` and run the following command
in another terminal. Call the Worker route directly because `sf dev`
doesn’t apply the rewrite.

```sh
curl -i --json '{"email":"reader@example.com"}' http://127.0.0.1:4173/newsletter
```

Expect HTTP 202 for the sample address and 422 if you omit the `@`. This
demo validates the input without storing addresses or sending mail.

## What to move

| Netlify feature | What this example does |
| --- | --- |
| Build command and publish directory | The CLI detects both in `netlify.toml`. Import your own dotenv export with `sf env import .env --from netlify`. |
| Redirects and headers | [`_redirects`](./site/_redirects) and [`_headers`](./site/_headers) travel with the prebuilt output. |
| Netlify Forms | The [form](./site/index.html) sends JSON to `/api/newsletter`. The [handler](./spacefast/functions/newsletter.ts) also accepts a regular form submission when JavaScript is off. |
| Scheduled function | [`spacefast.config.ts`](./site/spacefast.config.ts) requests `0 9 * * 1` for [`/weekly-digest`](./spacefast/functions/weekly-digest.ts). Spacefast runs it weekly at a provider-selected time. |
| Country banner | The static page works everywhere. Port request-time geolocation separately if you need it. |
| Build contexts and Lighthouse | Apply any environment overrides and run required audits separately when publishing prebuilt files. |

To publish the port you checked, run `sf publish dist --prebuilt`. A project
build from this example directory also reads the original Netlify settings.
Use `sf publish --allow-unsupported-platform-features` only after reviewing
the report. The flag lets a publish proceed with the original functions
still unconverted.

Read the [Netlify migration guide](https://spacefast.com/docs/guides/migrate-from/netlify/)
before switching DNS.

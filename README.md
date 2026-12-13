# Spacefast examples

Start with the behavior you want to test. Each directory is a separate project.
The full-stack examples use [Collections](https://spacefast.com/docs/collections/)
for content that editors publish and [Database](https://spacefast.com/docs/database/)
for app records. Spacefast manages SpacePress, the framework behind these apps.

## Save a note locally

Use Node.js 24 and the [Spacefast CLI](https://spacefast.com/docs/cli/).
The current examples use `spacefast@0.17.0`.

```sh
git clone https://github.com/spacefast/examples.git
cd examples/spacepress-comments
npx --yes spacefast@0.17.0 dev
```

Open the printed address in two tabs. Post a note in one tab and watch it appear
in the other. The first run sets up local WordPress and SQLite. Stop the server
with Ctrl+C. Validate the project and create an archive locally.

```sh
npx --yes spacefast@0.17.0 check
npx --yes spacefast@0.17.0 build
```

Neither command publishes the app.

## Choose a project

| If you need | Start here | Try this |
| --- | --- | --- |
| A form and shared data | [Window Seat](./spacepress-comments/) | Submit an empty note, then a valid one. Compare the validation and live updates. |
| Editor-managed articles and reader input | [Field Notes](./spacepress-kitchen-sink/) | Change a walk in the editor, compare its draft and published views, then read the JSON endpoint. |
| A Next.js site that works without JavaScript | [Static essays](./nextjs-static/) | Load an essay directly with scripting disabled. |
| Request-time rendering, route handlers or cookies | [Next.js server](./nextjs/) | Choose **Remember this browser** and inspect the cookie on the next request. The build packages OpenNext. |
| Next.js pages with shared state | [Screen Club](./nextjs-with-spacepress/) | Vote in a film poll. The static export reads totals from a server action that keeps individual votes private. |
| A static site from local content | [Astro field guide](./astro/) | Follow an illustrated bird entry to its generated page. |
| Astro pages that update between builds | [Field School](./astro-with-spacepress/) | Publish a session, then refresh the live schedule and compare it with the printed program. |
| An existing WordPress site as a content source | [Astro with WordPress](./astro-with-wordpress/) | Build a static article from the REST API. Changes on the source site need a rebuild. |
| A site that reads a connected service | [Live dashboard](./live-dashboard/) | Pair your browser and fetch rates through a restricted Connector role. The team needs Connectors access. |
| An agent integration | [MCP tool explorer](./mcp-tool-explorer/) | Compare Hosted and On-Device tools, then validate a call offline without sending it. |

For a frontend with a managed backend, build from the project root. Uploading
only `out/` or `dist/` leaves out the server actions. Use the framework's
development server for standalone frontends and `sf dev` for the combined
projects. Each README lists its prerequisites and an observable result.

## Bring an existing project

| Project | What to check |
| --- | --- |
| [Jekyll](./jekyll/) and [Gatsby](./gatsby/) | Build detection and the generated `_site` or `public` directory |
| [Blog templates](./blog-with-custom-templates/) | Static files, editable pages, layouts and themes |
| [Cloudflare Pages](./migrate-from-cloudflare-pages/) | Wrangler settings and Pages redirects and headers |
| [Vercel](./migrate-from-vercel/) | Build settings, redirects, rewrites, headers and scheduled tasks |
| [Netlify](./migrate-from-netlify/) | Which features import and how to port Functions, forms and plugin behavior |
| [PHP Functions to Workers](./functions-php/) | Move handlers to JavaScript and read the verified visitor session. The original PHP files are included for comparison. |

The original [Zero comments](./zero/) and [kitchen sink](./kitchen-sink/)
projects remain available for existing apps. Use Window Seat and Field Notes
for new projects.

## Recipes and checks

[Recipes](./recipes/) contains the prompts, metadata and outputs for
[spacefast.com/recipes](https://spacefast.com/recipes/). Keep each prompt in
its recipe. GitHub Actions checks the [public feed](https://spacefast.github.io/examples/manifest.json)
on every pull request. Changes to recipe metadata, prompts or the feed generator
publish the feed from the default branch. A manual workflow run also publishes
the feed. Changes to recipe sites publish the affected sites separately.

Pull requests build the example apps, run handler and MCP tests, check the
legacy projects with their original CLI and validate the recipes without
publishing. The local integration tests in Window Seat and Field Notes write
sample data to a running development site. Follow their READMEs to run them.

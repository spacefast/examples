# Spacefast examples

Each folder is an app you can run on its own. Start with a workflow, then
follow the links to the SDK code that makes it work.

## Build with SpacePress

| App | Try it | Follow the code |
| --- | --- | --- |
| [Field School](./astro-with-spacepress/) · Astro | Plan a workshop day, spot clashes and export a calendar. Move a workshop in the editor and watch the agenda update. | [One content schema](./astro-with-spacepress/src/content.config.ts), [a live SpacePress subscription](./astro-with-spacepress/src/Schedule.tsx) and [Spacefast routing](./astro-with-spacepress/astro.config.mjs) |
| [Screen Club](./nextjs-with-spacepress/) · Next.js | Pick Friday’s film, change your vote and print the standings. | [React mutation hook and typed client](./nextjs-with-spacepress/app/page.tsx), [private ballots and public totals](./nextjs-with-spacepress/sp/poll.ts) |
| [Window Seat](./spacepress-comments/) | Post a note in one tab and watch it appear in another. | [Server form](./spacepress-comments/sp/app/page.tsx) and [validated writes](./spacepress-comments/sp/comments.ts) |
| [Field Notes](./spacepress-kitchen-sink/) | Report the tide and publish a route change. | [Collections and tables](./spacepress-kitchen-sink/sp/schema.ts), [reader reports](./spacepress-kitchen-sink/sp/observations.ts) and [JSON route](./spacepress-kitchen-sink/sp/app/api/notes/route.ts) |

Use [Collections](https://spacefast.com/docs/collections/) for content that
editors publish and [Database](https://spacefast.com/docs/database/) for app
records. Spacefast manages SpacePress for both.

## Run Field School

Use Node.js 24 and the [Spacefast CLI](https://spacefast.com/docs/cli/).

```sh
git clone https://github.com/spacefast/examples.git
cd examples/astro-with-spacepress
npm ci
npx --yes spacefast@0.17.0 dev
```

The first run sets up local WordPress and SQLite. Open the Astro address,
save both workshops at 11:00 and choose **My day**. Stop the server with
Ctrl+C. Check the project and create a local archive with

```sh
npm test
npx --yes spacefast@0.17.0 check
npx --yes spacefast@0.17.0 build
```

## More frameworks and integrations

| If you need | Start here | Try this |
| --- | --- | --- |
| A Next.js site that works without JavaScript | [Static essays](./nextjs-static/) | Load an essay directly with scripting disabled. |
| Request-time rendering, route handlers or cookies | [Next.js server](./nextjs/) | Choose **Remember this browser** and inspect the cookie on the next request. The build packages OpenNext. |
| A static site from local content | [Astro field guide](./astro/) | Follow an illustrated bird entry to its generated page. |
| An existing WordPress site as a content source | [Astro with WordPress](./astro-with-wordpress/) | Build a static article with [the WordPress SDK](./astro-with-wordpress/src/lib/posts.ts). Changes on the source site need a rebuild. |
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

Pull requests build the example apps, run app, handler and MCP tests, check the
legacy projects with their original CLI and validate the recipes without
publishing. The local integration tests in Screen Club, Window Seat and Field Notes write
sample data to a running development site. Follow their READMEs to run them.

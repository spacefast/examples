# Spacefast examples

Each folder is an app you can run on its own. Start with a workflow, then
follow the links to the SDK code that makes it work.

## Choose a Spacefast app

| App | Try it | Follow the code |
| --- | --- | --- |
| [Field School](./astro-with-spacepress/) · Astro | Plan a workshop day, spot clashes and export a calendar. Move a workshop in the editor and watch the agenda update. | [One content schema](./astro-with-spacepress/src/content.config.ts), [a live SDK subscription](./astro-with-spacepress/src/Schedule.tsx) and [Spacefast routing](./astro-with-spacepress/astro.config.mjs) |
| [Screen Club](./nextjs-with-spacepress/) · Next.js | Pick Friday’s film, change your vote and print the standings. | [React mutation hook and typed client](./nextjs-with-spacepress/app/page.tsx), [private ballots and public totals](./nextjs-with-spacepress/sp/poll.ts) |
| [Sunday Soup Club](./volunteer-roster/) | Claim a lunch shift, then check in a volunteer as an organizer. Only organizers see names. | [Signup form](./volunteer-roster/sp/app/page.tsx), [private check-in sheet](./volunteer-roster/sp/app/organizer/page.tsx) and [server actions](./volunteer-roster/sp/roster.ts) |
| [Daywave Status](./status-page/) | Publish an incident, filter by service and follow recovery in HTML or JSON. | [Editor fields](./status-page/sp/schema.ts), [published updates](./status-page/sp/read.ts) and [status endpoint](./status-page/sp/app/api/status/route.ts) |
| [Coffee Flight](./coffee-flight/) · Vite | Label cups, taste blind and print the results. Flights stay in this browser. | [Spacefast Vite plugin](./coffee-flight/vite.config.js) for reloadable flight URLs and [scoring](./coffee-flight/src/flight.js) |
| [Window Seat](./spacepress-comments/) | Post a note in one tab and watch it appear in another. | [Server form](./spacepress-comments/sp/app/page.tsx) and [validated writes](./spacepress-comments/sp/comments.ts) |
| [Field Notes](./spacepress-kitchen-sink/) | Report the tide and publish a route change. | [Collections and tables](./spacepress-kitchen-sink/sp/schema.ts), [reader reports](./spacepress-kitchen-sink/sp/observations.ts) and [JSON route](./spacepress-kitchen-sink/sp/app/api/notes/route.ts) |

Use [Collections](./status-page/sp/schema.ts) for content that editors publish
and [Tables](./volunteer-roster/sp/roster.ts) for records your app writes.
The `app` setting in [spacefast.config.ts](./astro-with-spacepress/spacefast.config.ts)
enables the Spacefast runtime for server code in `sp/`.
The SDK imports in the frontend use the published package names
`spacepress/client` and `spacepress/react`.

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
| A changelog with tag archives and RSS | [Workshop updates](./spacepress-changelog/) | Compare the [typed collection loop](./spacepress-changelog/sp/components/Updates.tsx) with the feed for each tag. |
| A Worker that calls a Spacefast server action | [Field School bookings](./spacepress-workshop/) | Search published workshops and confirm a booking as its owner. The [permission test](./scripts/workshop/verify.mjs) exercises the built Worker and WordPress Ability. |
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

## Start from a recipe

Browse [Spacefast recipes](https://spacefast.com/recipes/) or open a
[prompt and its finished project](./recipes/). Try [Trailhead](./recipes/trailhead/)
for image delivery with Next.js, [the WordPress reader](./recipes/wp-react/)
for paginated posts or [a technical plan](./recipes/technical-plan/) for a
shareable document. Compare the [static status template](./recipes/status/)
with [Daywave](./status-page/) to see what changes when editors publish incidents.

Pull requests build the examples, run tests and check the
[recipe feed](https://spacefast.github.io/examples/manifest.json) without
publishing. [Recipe release rules](./recipes/README.md) cover changes on
the default branch. The local integration tests in Screen Club, Sunday Soup
Club, Window Seat and Field Notes write sample records to your development site.

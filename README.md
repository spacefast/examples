# Spacefast examples

Start a project from a [starter](./starters/), add a feature with an
[addition](./additions/) or explore a complete example below. The
[recipe gallery](./recipes/) pairs finished sites with prompts you can adapt.
Hosted shops are in private beta.

## Start from a folder

Try a [notes app](./starters/app/), [shared board](./starters/kanban/),
[browser game](./starters/game/), [Next.js app](./starters/next/),
[Astro app](./starters/astro/) or [local shop](./starters/shop/). Each folder has its own `spacefast.config.ts`.

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/spacefast/examples.git
cd examples
git sparse-checkout set starters/kanban
cd starters/kanban
sf check
sf dev
```

Open the board in a second browser. Sign in as an editor in the first,
add a card and move it. Both browsers should show the same column.
For Next.js, Astro and the game, run `npm install` in the starter directory before `sf dev`.

Use `sf add form`, `sf add auth`, `sf add shop` or `sf add ai-route` inside
an existing project. Run the command with `--dry-run` to see which files it
would write. An addition needs a project around it.

## Run a business app

Each folder runs independently. One Space holds one team's records.
SpacePress handles sign-in, permissions, queries and writes. The workspace
uses a React island with Base UI controls. Open `/guide/` for the public
instructions, written as editable Gutenberg blocks. An editor also sees
current counts in the guide and the SpacePress admin dashboard.
Change the brand color in `spacepress.config.ts` to update the workspace,
login, guide and WordPress editor together.

| App | Try the workflow | Screenshots |
| --- | --- | --- |
| [Stillroom · Booking](./booking/) | Open studio hours, reserve one as a customer and cancel it. | [Desktop](.github/examples/booking/desktop.png) · [Phone](.github/examples/booking/mobile.png) |
| [Orbit · CRM](./crm/) | Link a deal to a contact, move it across stages and log a call. | [Desktop](.github/examples/crm/desktop.png) · [Phone](.github/examples/crm/mobile.png) |
| [Tandem · Support](./support/) | Claim a ticket, add a staff note and reply to the customer. | [Desktop](.github/examples/support/desktop.png) · [Phone](.github/examples/support/mobile.png) |
| [Folio · Invoicing](./invoicing/) | Issue an invoice, print a PDF and record a deposit against the balance. | [Desktop](.github/examples/invoicing/desktop.png) · [Phone](.github/examples/invoicing/mobile.png) |
| [Interval · Projects](./projects/) | Schedule tasks, filter by owner and discuss progress on a timeline. | [Desktop](.github/examples/projects/desktop.png) · [Phone](.github/examples/projects/mobile.png) |
| [Fold · Forms](./forms/) | Publish a form, collect a response and download the CSV. | [Desktop](.github/examples/forms/desktop.png) · [Phone](.github/examples/forms/mobile.png) |
| [Proofroom · Client portal](./client-portal/) | Share a private file, request changes and approve a revision. | [Desktop](.github/examples/client-portal/desktop.png) · [Phone](.github/examples/client-portal/mobile.png) |

From the repository root with Node.js 24 and pnpm, choose one folder.
If you used the sparse checkout above, run `git sparse-checkout add booking scripts/apps` first.

```sh
cd booking
pnpm install --frozen-lockfile
pnpm generate --frozen
pnpm typecheck
npx --yes spacefast@0.19.0 check
npx --yes spacefast@0.19.0 dev
```

For Proofroom use `node tests/dev.mjs` instead of the last command to keep
private files outside the local web root. Open the address Studio prints
and sign in as an administrator. Loading sample records is optional and
saves them to the database. Use a separate subscriber account in another
browser profile to try a customer workflow. Each folder includes a remix
prompt, role descriptions and limits.

To compile a local archive, run
`npx --yes spacefast@0.19.0 build --skip-install --no-stream --output ../booking.tgz`
from the booking folder. The Spacefast CLI builds the island during packaging.
The generation step above also writes local assets for `sf check`.

### Remix with the native APIs

Start with a fresh Space. The initial migrations apply to empty databases. If you have data from an earlier draft with integer IDs or a different
form schema, migrate it explicitly before adopting the new relations.

| When you need to | Start here |
| --- | --- |
| Keep private information out of a public schedule | [Field access](booking/sp/data.ts) and an [owner-only calendar download](booking/sp/app/calendar/%5Bhour%5D/route.ts) |
| Preview a contact import and write it once | [CSV validation and transactional import](crm/sp/data.ts) |
| Separate published help from private conversations | [Gutenberg articles](support/sp/help.ts), [published search](support/sp/app/help/page.tsx) and [ticket policies](support/sp/data.ts) |
| Show outstanding balances to editors | [DataViews screen and cursor query](invoicing/sp/receivables.ts) |
| Follow project changes without losing a draft | [Live reads and comment receipts](projects/browser/App.tsx) |
| Keep a public form stable while editing | [Edition and submission rules](forms/sp/data.ts) |
| Recover an interrupted file transfer | [Native signed uploads](client-portal/browser/transfer.ts) and [private drafts](client-portal/sp/data.ts) |

For a coding agent, read the app's README, `sp/data.ts`, `sp/overview.ts`
and `tests/flow.mjs` first. Change the source and run `pnpm generate` to
refresh the typed client and review the migration. The compiler also writes
the local OpenAPI contract to `sp/_generated/openapi.json`. Check the generated
schema and types into Git with the migrations. Keep compiled JavaScript and
the WordPress installation out of the copy.

The client uses the site's current WordPress session. Subscribe to viewer-scoped
table reads with `useLive` and pass typed actions to `useMutation`. On this
release a query action returns a promise. Follow a related table for changes
when you need to refresh an aggregate. Direct writes to operational tables
are disabled. Each mutation validates its input and uses the caller's database
permissions. The `agents` flag controls discovery. Each request still requires
authorization.

For agents acting on a connected Space, inspect the editor-only
`<app>/workspace-summary` ability. It returns counts without customer details.
Folio also exposes `invoicing/unpaid-invoices` to editors for the receivables
screen. Its output contains only invoice IDs, due dates and balances.

To test booking from the repository root, install PHP 8.4 with mbstring,
PDO SQLite and SQLite3, then run the following with the app dependencies installed.

```sh
pnpm --dir scripts/apps install --frozen-lockfile
pnpm --dir scripts/apps exec playwright install chromium
node scripts/apps/run.mjs booking
```

The [browser harness](./scripts/apps/run.mjs) creates a disposable WordPress site,
checks permissions and saved changes, and refreshes the screenshots.
Replace `booking` with another app folder to run its flow. When maintaining
the common client, island and styles, edit [shared/workspace](./shared/workspace/)
and run `bun scripts/sync-shared.mjs` to update the standalone copies.

## Choose a Spacefast app

| App | Try it | Follow the code |
| --- | --- | --- |
| [Field School](./astro-with-spacepress/) · Astro | Plan a workshop day, spot clashes and export a calendar. Move a workshop in the editor and watch the agenda update. | [One content schema](./astro-with-spacepress/src/content.config.ts), [a live SDK subscription](./astro-with-spacepress/src/Schedule.tsx) and [Spacefast routing](./astro-with-spacepress/astro.config.mjs) |
| [Screen Club](./nextjs-with-spacepress/) · Next.js | Pick Friday’s film, change your vote and print the standings. | [React mutation hook and typed client](./nextjs-with-spacepress/app/page.tsx), [private ballots and public totals](./nextjs-with-spacepress/sp/poll.ts) |
| [Todo workspace](./todo/) | Plan your day in a list or board. Add a checklist and open a task by its own URL. | [Who can read a task](./todo/sp/schema.ts), [recurrence and blockers](./todo/sp/server.ts) and [list and board views](./todo/sp/app/page.tsx) |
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

## Update the CLI catalog

[The catalog](./catalog.json) lists projects by kind and slug. For example,
the app starter creates a notes app and the app recipe shows a task board.
Only starters and additions list files. Each path is relative to its project
directory, with a SHA-256 digest of the original file bytes.

1. Edit the source files under `starters/` or `additions/`, or add a runnable
   example at the repository root. Add or update the title and task summary
   in [the project descriptions](./scripts/catalog-projects.mjs).
2. For a gallery recipe, follow [the recipe guide](./recipes/README.md).
   The catalog takes its title and summary from `meta.json` and points to
   the finished `site/` directory. Prompts and preview links stay in the
   gallery feed.
3. Run these commands from the repository root and commit the regenerated
   `catalog.json` with the source changes.

```sh
bun scripts/build-catalog.mjs
bun test scripts/catalog.test.mjs
```

The tests rebuild the gallery feed and check that the committed catalog
matches the project files. Use lowercase letters, digits and hyphens in
directory slugs. Keep descriptions short and free of links, code and
personal information. Starter and addition files must be regular files
with distinct paths even on case-insensitive systems.

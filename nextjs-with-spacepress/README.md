# Screen Club · Next.js with Space DB

A static Next.js film program with a shared audience poll. Space DB stores
each vote and returns the totals. Use Node.js 24 with `npx` and the
[Spacefast CLI](https://spacefast.com/docs/cli/). From this directory run

```sh
npm ci
sf check
sf dev
```

Open the Next.js URL printed by the CLI. The first run sets up local WordPress
with SQLite. Vote for a film and reload. Open a second tab to check that the
new total persists.

[The client](app/page.tsx) reads `GET /wp-json/spacepress/v1/actions/results`
and sends a film ID to `POST /wp-json/spacepress/v1/actions/vote`.
[The server](sp/poll.ts) accepts only the listed films and keeps individual
rows private. Anyone who can reach the app can cast repeat votes, limited to
five requests per minute. This is an informal poll.

During `sf dev`, [Next.js](next.config.mjs) forwards `/wp-json` to the CLI's
local `SPACE_URL`. On a Space the static export and API share an origin.
Run `sf build` here to package both. To try a hosted version, use
`sf publish --target preview` from this directory. The preview has its own
database. Publishing only `out/` omits the poll backend.

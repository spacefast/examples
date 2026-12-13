# Screen Club · A film poll with Next.js

Visitors vote for a film on a static Next.js page.
[Database](https://spacefast.com/docs/database/) stores each vote in the
`votes` table. A SpacePress query returns only the totals.
Use Node.js 24. The commands below run the
[Spacefast CLI](https://spacefast.com/docs/cli/) with `npx`. From this directory run

```sh
npm ci
npx --yes spacefast@0.17.0 check
npx --yes spacefast@0.17.0 dev
```

Open the Next.js URL printed by the CLI. The first run sets up local WordPress
with SQLite. Vote for a film and reload. Open a second tab to check that the
new total persists.

[The client](app/page.tsx) reads `GET /wp-json/spacepress/v1/actions/results`
and sends a film ID to `POST /wp-json/spacepress/v1/actions/vote`.
[The server](sp/poll.ts) accepts only the listed films and keeps individual
rows private. Anyone who can reach the app can cast repeat votes, limited to
five requests per minute. This is an informal poll.

During local development, [Next.js](next.config.mjs) forwards `/wp-json` to
the CLI's local `SPACE_URL`. On a Space the static export and API share an origin.
Run `npx --yes spacefast@0.17.0 build` here to package both. To try a hosted
version, run `npx --yes spacefast@0.17.0 publish --target preview` from this
directory. The preview has its own database. Publishing only `out/` omits the
poll backend.

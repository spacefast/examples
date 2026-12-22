# Screen Club · Pick Friday’s film

[Open the live site](https://screen-club.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fscreen-club).

Run a film club vote with Next.js and a private [Spacefast Table](sp/poll.ts).
Each browser can change its pick. The organizer can refresh the standings and
print a tally that shows ties.

## Try it locally

Use Node.js 24 and run these commands from this directory.

```sh
npm ci
npx --yes spacefast@0.17.0 dev
```

Open the Next.js address the CLI prints. Pick Amber Dunes, then switch to
Lunar Taxi. The vote moves and the total stays the same. In a separate browser
profile, pick Amber Dunes. Refresh the first tally to see the tie. Choose
**Print tally** to get just the standings and screening details.

[spacefast.config.ts](spacefast.config.ts) names the Space and enables
the app. Client regeneration uses [the shared script](../scripts/generate-client.mjs)
and `tar` from a full repository checkout. Run `npm run generate` here after
the first build. The script compiles the app sources packaged by Spacefast
and copies back only the SDK schema and types.

## Follow a ballot

- [The page](app/page.tsx) creates a typed client with `spacepress/client`
  and binds `spacepress/react` to React. The `useMutation` hook calls
  `club.actions.vote` and disables the ballot while it saves.
- [The mutation](sp/poll.ts) checks the film and inserts or updates a row
  using a random ballot ID kept in local storage. The table is private.
  The public `club.actions.results()` query returns only counts by film.
- [The program](app/program.ts) holds the shortlist and ranks films by
  votes. The first-place films share the lead when counts match.

This is an informal poll. Anyone with the ballot ID can change that pick.
Clearing site data or using a different browser gives you a new ballot.
The server limits submissions to five per minute. Voting needs HTTPS or
localhost. The browser uses Web Locks to serialize submissions from open tabs
and shares the last confirmed choice through local storage.

## Change and check it

Edit the films in [the program](app/program.ts) and their allowed IDs and
counts in [the server](sp/poll.ts). Run `npm run generate` after server
changes and commit the regenerated [schema and types](sp/_generated/client/).

```sh
npm test
npm run test:local
npx --yes spacefast@0.17.0 check
npx --yes spacefast@0.17.0 build
```

The first test covers ranking offline. The local test needs `sf dev` running
in another terminal. It casts and changes a sample ballot, leaving one vote
in the local database. Set `PORT` to the Next.js port if it differs from 4173.

To test overlapping votes with Chromium, run `npx playwright install chromium`
and `npm run test:tabs` with the local server running. This adds a sample
ballot. Run it separately from other votes so the tally stays predictable.

[Next.js](next.config.mjs) forwards WordPress requests to the CLI’s local
`SPACE_URL`. On Spacefast the export and backend share an origin. Build from
this directory so the archive includes both.

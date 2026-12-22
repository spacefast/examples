# Field Notes

[Open the live site](https://field-notes-walks.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Ffield-notes-walks).

Read a harbor walk, report the tide, and compare what other readers saw.
An editor can add a change of route in WordPress without a new build.
This is the Spacefast app companion to the [original kitchen sink](../kitchen-sink/).

## Run locally

Use Node.js 22.19 or newer, `npx`, and the [Spacefast CLI](https://spacefast.com/docs/cli/).
Tested with `spacefast@0.17.0`. Run these commands in this directory.

```sh
sf check
sf build
sf dev
```

The build writes `.spacefast/build-output.tgz`. The first dev run sets up
WordPress Studio with SQLite. Open the local URL printed by the CLI.

1. Open **The useful edge** and choose **Low tide**, then **Add report**.
   The low tide total increases by one. Reload to check the saved total.
2. Open **Under the bridge**. Each walk has separate totals. A reader can
   report the same tide again on another visit.
3. Follow **Walks as JSON** to see a public directory and published updates.
   Try `/posts/unknown/` to see the custom missing page.

## Where the content lives

| File | Responsibility |
| --- | --- |
| [spacefast.config.ts](./spacefast.config.ts) | Enables the Spacefast app through the inline `app` setting. |
| [sp/walks.ts](./sp/walks.ts) | Both walks ship with the app, so a fresh database is enough. Keep a walk’s slug stable because it identifies the URL, editor updates and reader reports. |
| [sp/schema.ts](./sp/schema.ts) | Defines the editable `updates` collection and the `reports` table indexed by walk and tide. |
| [sp/observations.ts](./sp/observations.ts) | The public `reportTide` mutation checks the walk and tide, then uses `ctx.once` to save the report. Direct writes to the table are disabled. |
| [sp/app/posts/\[slug\]/page.tsx](./sp/app/posts/%5Bslug%5D/page.tsx) | Looks up the walk, counts each tide, handles the form, and displays the latest three published updates with WordPress comments. |
| [sp/app/api/notes/route.ts](./sp/app/api/notes/route.ts) | Serves `GET /api/notes` with walk summaries and the latest 20 published update titles and slugs. |

## Retry a report

The walk page gives each form a new `submissionId` and keeps it out of shared
caches. If the reply is lost, resending the same form returns the saved report
ID without adding another row. Spacefast keeps that receipt for seven days.
After a successful submission, the next form gets a fresh ID.

If you call `reportTide` directly, generate a UUID with `crypto.randomUUID()`
for each new report. Retry with the same request body, including the UUID.

## Add an editorial update

In the same site's WordPress admin, open **Walk updates** and add an entry.
Set the title to **Pier lookout reopened**, the walk to `the-useful-edge`,
and write a paragraph. Save a draft. Check as a signed-out reader that the
draft appears in neither the article nor `/api/notes`.

Publish the entry in WordPress. Refresh `/posts/the-useful-edge/` and check for
the update and its comment section below the form. The other walk stays
unchanged. First-time comments require moderation.

## Test the running app

Leave `sf dev` running. In another terminal in this directory, run the tests
against the default local port.

```sh
node --test test/walks.test.mjs
```

For a different port, pair `sf dev --port 4211` with
`PORT=4211 node --test test/walks.test.mjs`. The tests check the directory,
missing pages, invalid input, retries and per-walk counts. Two new visits and
one retry leave two local low tide reports. The mutation allows five attempts
per minute per signed-out address, so allow a minute between runs.

For a smaller example with a live board, see [Window Seat](../spacepress-comments/).

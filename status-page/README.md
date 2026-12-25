# Daywave Status

[Open the live site](https://daywave.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fdaywave).

Daywave is a fictional radio service. Editors publish incident updates in a
Spacefast [Collection](sp/schema.ts). Listeners can
see the current impact, filter the history by service or read the same data
as JSON. The page works with JavaScript off.

## Run locally

Use Node.js 24 and run these commands from this directory.

```sh
npx --yes spacefast@0.17.0 dev
```

Open the local address the CLI prints. The first run sets up WordPress
with SQLite. A fresh site shows a clearly marked demo until you publish
a service update.

1. Choose **Playback**. The timeline shows the interruption and recovery.
   The overall status still says **Degraded service** because Search is slow.
   Reload to keep the filter. Choose **Status JSON** to see all services.
2. In the local editor, open **Service updates**. Create a bulletin for
   **Library**, choose **Degraded**, add a title and describe the impact
   in **Listener update**. Save a draft. The public page stays in demo mode.
3. Publish the bulletin and reload. The fictional entries disappear. Playback
   and Search show **Unreported** until you publish updates for them.
4. Publish a new **Operational** bulletin for Library. Both entries remain
   in the history. Use a new bulletin for each change of condition so readers
   can follow an incident through recovery.

## Follow an update

- [The Space configuration](spacefast.config.ts) enables the Spacefast app.
  [The collection](sp/schema.ts) gives editors the publishing controls.
- [The reader](sp/read.ts) queries published entries by publication time,
  breaking ties by descending record ID. It reads the latest update for
  each service independently of the 20 most recent entries in the timeline.
- [The summary](sp/status.ts) gives outages priority over degraded service,
  then missing reports. Every service needs an operational report before
  the page shows **All services operational**. Conditions come from editors.
  The example does no automated monitoring.
- [The page](sp/app/page.tsx) keeps the filter in the URL.
  [The HTTP route](sp/app/api/status/route.ts) serves the unfiltered summary
  and timeline at `/api/status`. Check the `demo` flag before using the feed.
  If there are no published records, the demo reappears.

## Test and build

```sh
node --test test/status.test.mjs
npx --yes spacefast@0.17.0 check
npx --yes spacefast@0.17.0 build
```

The tests cover recovery, overlapping service incidents and missing reports.
The build creates a local archive without publishing.

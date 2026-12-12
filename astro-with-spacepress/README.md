# Field School · Astro with Spacefast Collections

The printed workshop program comes from [Markdown](content/sessions/).
The live schedule comes from the **Sessions** collection on the same Space.
Use Node.js 24. The commands below run the
[Spacefast CLI](https://spacefast.com/docs/cli/) with `npx`.
From this directory run

```sh
npm ci
npx --yes spacefast@0.17.0 check
npx --yes spacefast@0.17.0 dev
```

Open the Astro URL printed by the CLI. The first run sets up local WordPress
with SQLite. If there are no live sessions, the printed program stays open.

1. In SpacePress Admin, create a session with a title, speaker and a zero-padded
   local time such as `09:30`. Save a draft and refresh the schedule.
2. Publish the session in that same environment. Choose **Refresh schedule**.
   The live list now shows the session. Expand **Printed program** to compare
   it with the original copy.

[The query](sp/program.ts) returns up to 20 published sessions in time order.
The browser reads `/wp-json/spacepress/v1/actions/program`. During local development,
[Astro](astro.config.mjs) proxies that path to the CLI’s local `SPACE_URL`.
On a Space both use one origin.

Run `npx --yes spacefast@0.17.0 build` here to package Astro and the collection
query together. To try a hosted version, run
`npx --yes spacefast@0.17.0 publish --target preview` from the same directory.
The preview has its own records. Publishing only `dist/` omits the query.

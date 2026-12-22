# Field School · Plan a day of photography

[Open the live site](https://field-school.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Ffield-school).

Visitors can search by workshop, tutor or place, save a personal timetable,
spot clashes and download a calendar. Editors can move a workshop while
someone is reading the program.

## Try it locally

Use Node.js 24. From this directory run

```sh
npm ci
npx --yes spacefast@0.17.0 dev
```

Open the Astro address printed by the CLI. The first run sets up local
WordPress with SQLite. To work only on the printed program, use `npm run dev`.

1. In the printed program, save both workshops at 11:00. Choose **My day**.
   Both show a clash. Remove one, reload and download the remaining workshop
   as an `.ics` file. The agenda stays in this browser.
2. Choose **All**. In the local editor (SpacePress Admin), create a session
   with a title, speaker, location and start time such as `09:30`. A draft
   stays off the live schedule.
3. Publish it. The new session appears alongside the printed workshops.
   Save it, change its time in the editor and publish again. Keep the slug
   unchanged so the visitor’s agenda follows the move.

[spacefast.config.ts](spacefast.config.ts) names the Space and enables
the app. Client regeneration uses [the shared script](../scripts/generate-client.mjs)
and `tar` from a full repository checkout. Run `npm run generate` here after
the first build. The script compiles the app sources packaged by Spacefast
and copies back only the SDK schema and types.

## Follow a workshop

- [Astro’s content schema](src/content.config.ts) defines the Sessions
  collection for both Astro and the Spacefast editor. The [Markdown files](content/sessions/)
  are public. [Astro](src/pages/index.astro) renders them into HTML so visitors
  can read the entire printed program without JavaScript.
- [The schedule](src/Schedule.tsx) is a Preact island. It passes the
  [generated schema](sp/_generated/client/schema.ts) to `createClient` from
  `spacepress/client` and subscribes to published sessions ordered by time.
  A matching slug updates a printed workshop in place. For example, publish
  a session with the slug `first-light` to move the morning walk. Unpublishing
  that update restores the printed version. The Markdown files stay in the
  project and the editor holds only the changes and additions. If the
  connection drops, the last schedule stays visible.
- [The Astro integration](astro.config.mjs) uses `@spacefast/astro` to send
  visitors from `/schedule` to the timetable in development and in the build.
  The development proxy forwards SDK traffic to the CLI’s local WordPress.
- [The event](src/program.ts) runs on one summer Saturday in Britain.
  Use 24-hour `HH:mm` times. A missing location defaults to the boathouse.
  Sessions with unrecognized times stay on the page and out of the calendar.
  Workshops last 90 minutes. The
  [calendar export](src/calendar.ts) converts BST to UTC and uses stable
  event IDs. Change the date and offset together for a different season.

## Check your changes

After editing the collection fields, run `npm run generate` and commit the
updated [schema and types](sp/_generated/client/). Run these commands from
the project root to test the agenda and package the frontend with its backend.

```sh
npm test
npm run check
npx --yes spacefast@0.17.0 build
npx --yes spacefast@0.17.0 check
```

# Sunday Soup Club

Share the jobs at a neighborhood lunch. Each volunteer picks an open shift and
enters a name or nickname for the organizer. Everyone else sees which jobs are
filled. A regular HTML form works even with JavaScript off.

## Run locally

From this directory, use Node.js 24 and the [Spacefast CLI](https://spacefast.com/docs/cli/).

```sh
npx --yes spacefast@0.17.0 check
npx --yes spacefast@0.17.0 build
npx --yes spacefast@0.17.0 dev
```

Open the printed address in two browsers. Select the same shift in both, then
submit the first form. The second submission asks you to choose another job.
Reload to see the filled shift and the remaining places. The first run sets up
WordPress Studio with a local SQLite database. The build creates a local archive.

## Make it yours

Change the lunch details in [the page](sp/app/page.tsx) and edit the
`shifts` list in [the roster](sp/roster.ts). Each ID stands for one place.
For a second person on the same job, give the extra place a distinct ID.
Keep IDs stable after signups open and use new IDs for a new lunch.

[The Spacefast config](spacefast.config.ts) enables the app. The form calls a
server mutation and `useFormState` shows validation errors or a confirmation.
A unique slot in the signups Table prevents
two signups taking the same place. Organizers with editor access can read
the signup rows. The page reads only slot IDs to calculate availability.

This is for a trusted group. The form accepts self-reported names, collects
no contact details and sends no reminders. Anyone with access can take more
than one shift. The mutation allows eight attempts per minute.

## Test a signup

Keep the local server running. In another terminal, run the browser test here.

```sh
npm --prefix test ci
npm --prefix test exec -- playwright install chromium
npm --prefix test test
```

Set `PORT` to the local site port if it differs from 4173. The test needs an
open shift and leaves it filled with a sample signup. It checks blank names,
a stale form, the public view and the layout on a narrow phone.

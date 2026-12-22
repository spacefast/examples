# Sunday Soup Club

[Open the live site](https://soup-club.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fsoup-club).

Share the jobs at a neighborhood lunch. Each volunteer picks an open shift and
enters a name or nickname for the organizer. Everyone else sees which jobs are
filled. Organizers check people in at the kitchen door. The forms work even
with JavaScript off.

## Run locally

From this directory, use Node.js 24 and the [Spacefast CLI](https://spacefast.com/docs/cli/).

```sh
npx --yes spacefast@0.17.0 check
npx --yes spacefast@0.17.0 build
npx --yes spacefast@0.17.0 dev
```

The build creates a local archive. The first run sets up WordPress Studio
with a local SQLite database.

1. Open the printed address in two separate browser profiles. Select the same
   shift in both and submit the first form. The second submission asks you to
   choose another job.
2. In one profile, choose **Sign in to edit** in the local development toolbar.
   Open **Volunteer check-in** to see names beside claimed shifts. Choose
   **Check in** when a volunteer arrives. Reload to see their saved status.
3. In the signed-out profile, the shift still says **Filled**. Visiting
   `/organizer/` directly also keeps the names private.

![The editor’s check-in sheet shows who has arrived and which jobs are open.](../.github/examples/volunteer-roster/organizer.png)

[See the phone layout](../.github/examples/volunteer-roster/organizer-mobile.png) · [Watch a volunteer check in](../.github/examples/volunteer-roster/organizer-check-in.mp4)

## Make it yours

Edit `lunch` and `shifts` in [the roster](sp/roster.ts) to update both pages.
Each shift ID stands for one place.
For a second person on the same job, give the extra place a distinct ID.
Keep IDs stable after signups open and use new IDs for a new lunch.

[The Spacefast config](spacefast.config.ts) enables the app. Each time the
[signup form](sp/app/page.tsx) renders, it gets a fresh `submissionId`, even
after an error. Retrying the original request sends the same ID and fields,
so `join` can return the same confirmation through `ctx.once`. If a volunteer
tries again with different details, the new form has its own ID.
A unique slot in the signups table keeps two people from claiming the same
place, even when they submit different forms at once.

The public page reads only slot IDs to calculate availability. Reading names,
opening [the check-in sheet](sp/app/organizer/page.tsx) and calling `checkIn`
each require editor or administrator access. Checking someone in twice keeps
the same arrival status.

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
an identical retry, a changed request with a reused ID, a stale signup,
private check-in, signed-out access and the layout on a narrow phone.

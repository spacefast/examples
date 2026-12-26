# Stillroom

A one-room photography studio in Reykjavík. Publish available hours, reserve
an appointment, and cancel it to put the hour back on the calendar. The desktop
view shows seven days. On a phone, choose a date to see its agenda.

## Run locally

Use Node.js 24 or newer and pnpm.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
npx --yes spacefast@0.19.0 dev
```

The standalone [SpacePress config](spacepress.config.ts) names the app.
After changing the schema or actions, run `pnpm generate` to refresh the
client types and inspect the generated migrations before sharing your remix.

Open the local address and sign in as an editor or administrator. Choose
**Add hours** to start with a clean schedule. On an empty calendar, **Load
sample week** adds real availability and fictional bookings starting tomorrow.
Use that option only in a demo Space. You can cancel sample bookings like any
other booking.

- Open one or more adjacent hours from **Add hours**. Selecting a free hour lets
  staff record a booking or close the hour. A booked hour must be cancelled
  before it can be closed.
- Visitors can see availability. Signed-in customers can reserve a time, see
  all upcoming reservations under **My sessions**, and cancel their own
  future appointments. The account that reserves a time owns the booking.
  Use **Show more sessions** to see the next five appointments in date order.
  Staff entering a booking by phone manage it themselves.
- In **My sessions**, choose **Add to calendar** to download a single
  appointment as an iCalendar file. If you cancel the booking, remove
  the event from your calendar as well. The file is a one-time export.
- A session lasts one hour. All times use Reykjavík local time, UTC year-round.
  Appointments start on the hour from 09:00 through 16:00. Past hours are
  read-only. The app does not collect payments or send email.

## How reservations work

Each Space runs a single studio calendar. [The server](sp/data.ts) disables
the direct slot endpoints and runs every action with the caller’s permissions.
Field rules restrict names, email addresses, session types and notes to staff
and the account that booked. The calendar exposes the hour, availability
and revision to other visitors. A customer can reserve an open slot or
cancel their own booking. Only staff can open or close hours.

Every transition writes a unique pair of hour and revision to the staff
history in the same transaction. If two people select the same opening, only
one claim can commit. A request from a stale calendar cannot reclaim an hour
after a cancellation. A cancellation clears the active contact details and
records the actor and time of the change.

[The React island](browser/App.tsx) binds the generated SpacePress actions to
Base UI dialogs with `useMutation`. Staff calendars watch the history count
with `useLive` and refresh the current week when it changes. Visitors and
customers can use **Reload calendar** to check current availability.
After an interrupted booking, check **My sessions** before trying again.

The [calendar route](sp/app/calendar/%5Bhour%5D/route.ts) checks sign-in,
ownership and availability on every download. Only the booking account can
export a future reservation. The file contains the session type, location
and UTC times. It omits contact details and private notes.

## Verify

Once the repository's [app test dependencies](../scripts/apps/package.json)
and Chromium are installed, run `node scripts/apps/run.mjs booking` from the
repository root. The [browser flow](tests/flow.mjs) exercises a staff member,
two separate customer accounts and a guest on a disposable WordPress site.
It checks private details, cross-session staff updates, owner-only calendar
downloads, cancellation, paged upcoming sessions and a simultaneous claim
for one hour.

Edit the [public workspace guide](sp/app/guide/page.md) in Gutenberg when
you change the workflow. Staff can also see [upcoming hour totals](sp/overview.ts)
in the guide and the admin dashboard. The editor-only `workspaceSummary`
query lets an agent read those same counts without returning customer data.

## Remix prompt

> Adapt Stillroom into a one-room recording studio. Change the name, session
> types and hours in the browser and server together. Keep the UTC schedule,
> private customer details, editor-only availability and unique revision
> checks. Update the sample week and browser flow, then verify that two
> customers competing for one hour cannot both reserve it.

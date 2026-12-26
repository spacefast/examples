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
- A session lasts one hour. All times use Reykjavík local time, UTC year-round.
  Appointments start on the hour from 09:00 through 16:00. Past hours are
  read-only. The app does not collect payments or send email.

## How reservations work

Each Space runs a single studio calendar. [The server](sp/data.ts) denies
direct access to the slots table and returns contact details only to the
customer who booked or to staff. It checks hours, session type, identity and
the slot revision. Each change writes a unique pair of hour and revision
to a private history table in the same transaction. If two people select the
same opening, only one claim can commit. A request from a stale calendar
cannot reclaim an hour after a cancellation. A cancellation clears the active
contact details and records the actor and time of the change.

[The React island](browser/App.tsx) uses Base UI dialogs. Reload the calendar
to pick up changes by other visitors or check the result after a lost response.

## Verify

Once the repository's [app test dependencies](../scripts/apps/package.json)
and Chromium are installed, run `node scripts/apps/run.mjs booking` from the
repository root. The [browser flow](tests/flow.mjs) exercises a staff member,
two separate customer accounts and a guest on a disposable WordPress site.

Edit the [public workspace guide](sp/app/guide/page.md) in Gutenberg when you change the workflow.

## Remix prompt

> Adapt Stillroom into a one-room recording studio. Change the name, session
> types and hours in the browser and server together. Keep the UTC schedule,
> private customer details, editor-only availability and unique revision
> checks. Update the sample week and browser flow, then verify that two
> customers competing for one hour cannot both reserve it.

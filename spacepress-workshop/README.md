# Confirm a workshop booking

[Open the live site](https://field-school-bookings.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Ffield-school-bookings).

This standalone backend example uses the same setting as the
[Field School timetable](../astro-with-spacepress/). Run the two projects separately.

An editor invites a student by creating a booking. The student can confirm
their own place while registration is open. The Worker and the WordPress
Ability call the same mutation.

| Request | Action |
| --- | --- |
| `GET /api/workshop-search?term=night` | `findWorkshops` returns the titles and slugs of published workshops. |
| `POST /api/confirm-booking` with JSON `{"bookingId":7}` | `confirmBooking` checks the current student, the booking and the workshop. Use a booking ID from your test data. |
| `POST /wp-json/wp-abilities/v1/abilities/field-school/confirm-booking/run` | Send `{"input":{"bookingId":7}}` as an authorized app user. The Ability applies the same checks. |

[The Worker](sp/app/api/confirm-booking/route.ts) requires a WordPress
login cookie before calling the mutation. Without visitor cookies a Worker
can act as a service. A cookie alone grants no access. The Worker passes
only the booking ID as input.
[The mutation](sp/actions.ts) takes the student’s ID from the session.
[The table](sp/schema.ts) limits reads to the student's own bookings and
blocks direct updates. The mutation uses one privileged update to set
`confirmed` after the checks pass.

## Run the permission test locally

Use Node.js 24 or newer, PHP with SQLite, tar and Spacefast CLI 0.17.0.
Run these commands from this directory with a free Studio port.

```sh
export SPACEFAST_HOME="$(mktemp -d)"
export DEV_CONFIG_DIR="$SPACEFAST_HOME/studio-state"
sf check
sf build --output "$SPACEFAST_HOME/workshop.tgz"
mkdir -p "$SPACEFAST_HOME/app/sp/app"
cp spacefast.config.ts "$SPACEFAST_HOME/app/"
cp sp/schema.ts sp/actions.ts "$SPACEFAST_HOME/app/sp/"
cp sp/app/page.tsx "$SPACEFAST_HOME/app/sp/app/"
sf dev --dir "$SPACEFAST_HOME/app" --no-watch
```

Wait for the local WordPress address. Press Ctrl+C, then use the same shell.

```sh
node --test ../scripts/workshop/verify.mjs
```

This CLI version builds Worker routes but can't serve them in `sf dev`.
The copy runs only the app. The test loads the compiled Worker from the
archive, sets a local WordPress user and sends each action through the
WordPress REST API. It creates local accounts and records and blocks mail.
It doesn't test a hosted session or the network connection to a Worker.

A signed-out write returns 401. Another student's booking looks missing
(404). A direct update returns 403 even for the owner. The test reads the
row again after these attempts, confirms the booking as its owner, and
checks that the change persisted. It also checks a separate invitation
through the Ability and refuses a booking after registration closes.

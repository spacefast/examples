# Live dashboard through a connector

[Open the live site](https://live-rates.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Flive-rates).

Choose this example for a static dashboard that shares one team connection
across visitors. It reads euro exchange rates from the Space’s own
`/__spacefast/connectors/rates/<tool>` route. Spacefast calls the upstream
service, so the page needs no API key or application server.

[Connectors](https://spacefast.com/docs/connectors/) are in **Public Beta**
on Go, Pro, and Enterprise. Personal teams receive `feature_unavailable`.
You can check and pack the page locally on any plan.

| File | What it does |
| --- | --- |
| [`spacefast.config.ts`](./spacefast.config.ts) | Declares the `rates` role with a team connection, two read tools, pinned arguments, and a 15-minute cache |
| [`index.html`](./index.html) | Imports `/__spacefast/client.js`, watches both tools every 60 seconds, and renders each state the route answers. Each sparkline reads one day by pointer or by keyboard (focus it, then use the arrow keys, Home and End) |
| [`styles.css`](./styles.css) | Light and dark styles |

The data comes from [Frankfurter](https://frankfurter.dev), a free, open-source
API for European Central Bank reference rates. It needs no account and no key,
and it publishes an OpenAPI spec, so anyone can reproduce this example.

## Check the page locally

From this directory, use the [Spacefast CLI](https://spacefast.com/docs/cli/)
to run `sf check` and `sf build`. These commands check the role configuration
and pack the page without reading live rates.

For a live preview, sign in to a team with Connectors. A team owner or admin
can register Frankfurter and connect a team account. Reuse an existing
connection if there is one.

```sh
sf connectors create https://api.frankfurter.dev/v1/openapi.json --slug frankfurter
sf connectors connections connect frankfurter --owner team
sf connectors connections list --connector frankfurter
sf dev
```

Open the one-time pairing link printed by `sf dev`, then open `/` on the same
local server. Treat that link like a secret. Paired reads use your team’s
real connection. Check that the four currency tiles load and use the arrow
keys on a sparkline to inspect an earlier rate.

## Publish and bind the role

Run `sf publish` from this directory, then check `sf connectors bindings`.
Publishing a live version as a team owner or admin can bind the only eligible
connection automatically. If `rates` is unbound, use the connection ID from
the list above in `sf connectors bind rates CONNECTION_ID`.

An owner or admin can enable site serving with
`sf connectors connections update CONNECTION_ID --serving`. Members can
request approval with `sf connectors serving create rates`.

For a public, link-shared, or password-protected Space, review
[who can read the connection](https://spacefast.com/docs/connector-accounts/)
first. Only if every visitor should see these rates, an owner or admin can
run `sf connectors public-serving set rates --enable`. Binding a different
account resets that permission.

## What the page proves

- **No key in the browser.** The page only names a role and a tool. The
  connection and its credential stay with Spacefast.
- **Pinned arguments.** `base` and `symbols` are fixed in `spacefast.config.ts` and applied
  on the server. A page that sends a different value gets
  `connector_arg_pinned`, so this page can only read the four rates it declares.
- **A tool allowlist.** The role lists two read tools. Any other tool on the
  connector answers `connector_tool_not_allowed`.
- **One shared read.** Every viewer asking the same question in the same
  15 minutes shares one upstream request (`cache: "15m"`). The 60-second
  refresh on the page only checks that shared answer. The 30-day window is
  worked out at each refresh in UTC days, so a tab left open overnight moves to
  the new day's window and keeps sharing it with new visitors. The footer shows the upstream
  fetch time (`cachedAt`) when available. Otherwise it shows when the page
  received the answer.
- **Real states.** When a read needs attention, the page displays the
  connector’s message and any available action.

| State | When | What the page shows |
| --- | --- | --- |
| `loading` | First request in flight | "Loading rates…" |
| `ok` | Bound, connected, serving | Four rate tiles with 30-day sparklines |
| `pairing_required` | Local browser has not paired with `sf dev` | Instructions to open the one-time pairing link |
| `sign_in_required` | A tool requires a signed-in viewer | A **Sign in** link when available |
| `unbound` | No connection bound to `rates` yet | "The site owner needs to connect this service." |
| `connect_required` | A role needs the viewer's own account (visitor roles) | The message and a **Connect** button to `connectUrl` |
| `reconnect_required` | A connection expired | The message and a **Connect** button when available |
| `approval_pending` | A policy requires a decision | The message and a **Review** link when available |
| `running` | A read is still in progress | The service’s progress message |
| `forbidden` (HTTP 403, `connection_forbidden`) | Site serving is off, public serving is not allowed, or team policy blocks the connector | "You do not have permission to use this connection." |
| Any other error | The service or route is unavailable | The route's message and **Try again** |

`forbidden` arrives as an RFC 9457 problem, so the client reports it as
`state: "error"` with `error.code === "connection_forbidden"`. The tile data
from the last good answer stays on screen when a refresh fails.

The two tools are separate reads with separate states. If the 30-day history
read is loading, waiting for approval, needs a connection, or fails, the rate
tiles still show and the history read's own message takes the sparklines'
place.

## The same page in React

In a React project, install the client and let `sf dev` or `sf publish` write
`spacefast.generated.ts` from the same role. You can also run `sf client`.

```sh
npm install @spacefast/client react
```

```tsx
import { useConnector } from "@spacefast/client/react";
import { space } from "./spacefast.generated";

export function Rates() {
  const latest = useConnector(space.connectors.rates["currentRates.getLatest"], {}, { every: "60s" });

  if (latest.state === "loading") return <p>Loading rates…</p>;
  if (!latest.data) return <p>{latest.message}</p>;
  return (
    <ul>
      {Object.entries(latest.data.rates).map(([symbol, rate]) => (
        <li key={symbol}>
          EUR → {symbol}: {rate}
        </li>
      ))}
    </ul>
  );
}
```

The generated types leave out the pinned `base` and `symbols`, so the
arguments object is empty.

## Boundaries

A plain file server has no Spacefast client or connector route. Use `sf dev`
or a published Space. This repository’s workflow builds the page without
publishing it. The team that owns the connection controls site serving.

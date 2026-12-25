# A changelog with tag archives and RSS

[Open the live site](https://workshop-updates.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fworkshop-updates).

Subscribe to all workshop updates or just the fixes. Each archive and
its RSS feed use the same published records.

[The app config](spacefast.config.ts) gives updates and tags their own
permalinks. [The collection](sp/schema.ts) sets the RSS date, description
and item count. [The loop](sp/components/Updates.tsx) loads the tags for
each published item. On a tag archive the same loop inherits the tag from
the URL.

## Try it locally

Use Node.js 24 and PHP 8.3 or newer with SQLite. The commands below run
Spacefast CLI 0.19.0 without a global install. From this directory, start
a fresh local WordPress site. Keep this terminal open.

```sh
export SPACEFAST_HOME="$(mktemp -d)"
export DEV_CONFIG_DIR="$SPACEFAST_HOME/studio-state"
echo "$SPACEFAST_HOME"
npx --yes spacefast@0.19.0 check
npx --yes spacefast@0.19.0 dev --host 127.0.0.1 --port 4173 --no-watch
```

Wait for the local address. In a second terminal, open this same directory.
Paste the path printed by `echo` when prompted. The seed script imports
the sample records into the local SQLite site. Running it again leaves
unchanged records alone.

```sh
printf 'Path to SPACEFAST_HOME: '
read -r SPACEFAST_HOME
export SPACEFAST_HOME
npx --yes --package=spacefast@0.19.0 -- node test/seed.mjs
PORT=4173 node --test test/feeds.test.mjs
```

Open [Workshop updates](http://127.0.0.1:4173/changelog/) and follow
**Fixes**. You should see **Waitlist reminders** and **Booking links**.
**Night photography** belongs to **Classes**. Press Ctrl+C in the first
terminal when you finish.

| Page on the local site | RSS |
| --- | --- |
| `/changelog/` | `/changelog/feed/` |
| `/changelog/tags/fixes/` | `/changelog/tags/fixes/feed/` |
| `/changelog/tags/classes/` | `/changelog/tags/classes/feed/` |

The main page lists all published updates. Each tag archive shows only
its own updates. The pages and feeds put the newest date first. When
two fixes share a date, the higher record ID comes first. The draft stays
out of all pages and feeds, and its own link returns 404. The test checks
the order, titles, dates, links, tags and descriptions against the sample
records.

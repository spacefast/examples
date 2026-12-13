# A changelog with tag archives and RSS

Use a CLI and runtime that support inline `app.permalinks`, `CollectionLoop`
and collection feeds. Spacefast CLI 0.17.0 rejects this configuration.

[The app config](spacefast.config.ts) gives updates and tags their own
permalinks. [The collection](sp/schema.ts) sets the RSS date, description
and item count. [The loop](sp/components/Updates.tsx) loads the tags for
each published item. On a tag archive the same loop inherits the tag from
the URL.

## Try it locally

Use Node.js 24 or newer and PHP with SQLite. From this directory, start
a fresh WordPress Studio instance.

```sh
export SPACEFAST_HOME="$(mktemp -d)"
export DEV_CONFIG_DIR="$SPACEFAST_HOME/studio-state"
echo "$SPACEFAST_HOME"
sf check
sf dev --host 127.0.0.1 --no-watch
```

In another terminal, enter this directory and set `SPACEFAST_HOME` to the
path printed above. Import the sample JSON into the local SQLite site
and test the public pages.

```sh
node test/seed.mjs
node --test test/feeds.test.mjs
```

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

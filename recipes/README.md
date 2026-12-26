# Recipes

This directory powers the public Spacefast recipe gallery. A recipe is a prompt
an agent can customize, the finished site that proves the prompt, and metadata
for displaying both together.

```text
recipes/<slug>/
  prompt.md   # copy-paste instructions for an agent
  meta.json   # title, summary, setup questions, live URL, and publish mode
  site/       # the finished project
  README.md   # implementation notes and live link
```

Start with [`TEMPLATE.md`](./TEMPLATE.md) and
[`meta.example.json`](./meta.example.json). The directory name, metadata slug,
badge attribute, and default Spacefast space slug must agree.

## Try a project

| Project | Source | Desktop and phone |
| --- | --- | --- |
| [Community garden](./garden/prompt.md) | [Bed requests and organizer inbox](./garden/site/) | [Desktop](../.github/examples/garden/desktop.png) · [Phone](../.github/examples/garden/mobile.png) |
| [Bill splitter](./tip/prompt.md) | [Receipt and exact shares](./tip/site/) | [Desktop](../.github/examples/tip/desktop.png) · [Phone](../.github/examples/tip/mobile.png) |
| [Savings calculator](./savings/prompt.md) | [Compound interest and goal dates](./savings/site/) | [Desktop](../.github/examples/savings/desktop.png) · [Phone](../.github/examples/savings/mobile.png) |
| [Interactive docs](./docs/prompt.md) | [Query editor and results](./docs/site/) | [Desktop](../.github/examples/docs/desktop.png) · [Phone](../.github/examples/docs/mobile.png) |
| [Survey report](./report/prompt.md) | [Sample responses and charts](./report/site/) | [Desktop](../.github/examples/report/desktop.png) · [Phone](../.github/examples/report/mobile.png) |

## What belongs in the gallery

Choose one example per task. Check the main action on a phone and a desktop,
including invalid input, a retry and the final result. If it saves a record,
reload it as the intended reader. Label sample data and leave out buttons that
lead to placeholder sites. Keep editable content in WordPress blocks when possible.
Check the [app list](../README.md) before introducing a second version of an existing task.

Set `"listed": false` in `meta.json` to take a recipe out of discovery.
Its source, published Space, prompt and detail URL stay available. The website
reads this flag from the manifest. The CLI catalog contains only listed recipes.
Older manifests without the flag still work.

| Retired from discovery | Where to start instead |
| --- | --- |
| App prototype | [Shared board](../starters/kanban/) or [task workspace](../todo/) |
| Static status and changelog | [Incident editor](../status-page/) or [release feed](../spacepress-changelog/) |
| Simulated growth dashboard | [Live dashboard](../live-dashboard/) with Connectors access |
| Link-in-bio, newsletter, QR reorder and CLI landing | Supply real destinations before listing these again. |

After changing a recipe title, summary, listing or slug, rebuild the
[CLI catalog](../catalog.json) and commit it with the recipe. Run the
generator and tests from the repository root.

```sh
bun scripts/build-catalog.mjs
bun test scripts/catalog.test.mjs
```

## Recipes that take replies

A recipe with a form keeps its server code in `site/sp/`. Editors read the
replies at `/inbox`. Hand-written pages go in `site/public/`. Astro and Vite
recipes copy `sp/` into `dist/` after the build.

Every recipe is published and copied as its own folder, so it can't import from
outside it. The code they have in common lives in [`shared/`](../shared/): the
form sender, the CSV writer, the inbox styles, the build step and the notice
that tells visitors a form is live. Edit it there, then copy it into the recipes.
The catalog test fails if a copy differs.

```sh
bun scripts/sync-shared.mjs
```

Put `<example-notice></example-notice>` in each form that saves replies. Its code
is copied into `save-reply.js`, so a page can't save without showing the notice.

Submit every form against a local Space. The check loses a response and
retries, then opens the inbox as a visitor and as an editor. It needs `bun`
and a Chromium browser.

```sh
npm ci --prefix volunteer-roster/test
npx --prefix volunteer-roster/test playwright install chromium
node scripts/check-recipe-forms.mjs garden
node scripts/check-recipe-tools.mjs
```

On `master`, changes to prompts, metadata or the feed generator publish the
manifest. Changes under a recipe’s `site/` publish that site. A push that
also changes the publishing workflow skips both releases. Use a manual run
after reviewing the changes. A manual run publishes the feed and either
the selected site or every site if the slug is empty.

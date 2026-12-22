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

After changing a recipe title, summary or slug, rebuild the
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
```

On `master`, changes to prompts, metadata or the feed generator publish the
manifest. Changes under a recipe’s `site/` publish that site. A push that
also changes the publishing workflow skips both releases. Use a manual run
after reviewing the changes. A manual run publishes the feed and either
the selected site or every site if the slug is empty.

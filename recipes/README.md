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

Run the catalog checks from the repository root:

```sh
bun test scripts/catalog.test.mjs
```

On `master`, changes to prompts, metadata or the feed generator publish the
manifest. Changes under a recipe’s `site/` publish that site. A push that
also changes the publishing workflow skips both releases. Use a manual run
after reviewing the changes. A manual run publishes the feed and either
the selected site or every site if the slug is empty.

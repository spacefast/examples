# Ledger docs

[Open the live site](https://docs.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fdocs) or [start from the prompt](./prompt.md).

A multi-page documentation site for **Ledger**, a fictional type-safe reactive store for
TypeScript. The overview opens on a **live query**: edit the code and the result beside it
updates, tick a record or insert one and it updates again.

The code you type really runs. `site/src/lib/sandbox.ts` puts it in a sandboxed iframe with
its own origin and a policy that blocks the network, inside a new worker for every run that is
stopped after one second. Only text comes back to the page. `site/src/lib/ledger.js` is the
small query engine it runs against.

The rest is a documentation shell: a grouped sidebar, the article, and an "On this page" list
that follows your scroll. There is a **Getting started** page, three **guides**, an **API
reference** and a **changelog**. Code blocks are highlighted at build time with Astro's
`<Code>` and have a **Copy** button. The header has a **version menu** that shows a notice for
older versions, and a **search** you open with the button, **⌘K** or `/`.

White and graphite, with violet only for values in code. Geist and Geist Mono.

## Tech

- **Astro 7**, static output, no runtime backend.
- Navigation, the search index and the live query's records live in `site/src/data/site.ts`.
- Two layouts (`Base`, `Docs`) and small components: `LiveQuery`, `TopNav`, `Sidebar`,
  `Search`, `CodeBlock`, `Footer`.

## Develop

```bash
cd site
bun install      # or npm install
bun run dev      # local dev server
bun run build    # static output in dist/
```

## Publish to Spacefast

```bash
cd site && bun run build
npx --yes spacefast@0.19.0 publish dist --prebuilt --wait
```

Keep any claim link private. See
[`prompt.md`](./prompt.md) to regenerate or personalize this site with your own library.

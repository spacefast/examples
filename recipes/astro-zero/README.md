# Marginalia

[Open the live site](https://astro-zero.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fastro-zero) or [start from the prompt](./prompt.md).

An Astro blog where every post has live comments and emoji reactions, published as
one Space. Astro renders the essays at build time. Server code in `site/sp/` keeps
the notes in the margin beside them. A reader's own notes and reactions are highlighted.

## Where things are

| File | What it does |
| --- | --- |
| [`site/sp/comments.ts`](site/sp/comments.ts) | The tables, the `thread` query and the mutations |
| [`site/sp/shared.ts`](site/sp/shared.ts) | Limits, reactions and the list of posts that take comments |
| [`site/sp/app/moderate/page.tsx`](site/sp/app/moderate/page.tsx) | The editor-only page at `/moderate` |
| [`site/src/margin.ts`](site/src/margin.ts) | Calls the server and follows changes |
| [`site/src/components/Margin.tsx`](site/src/components/Margin.tsx) | The comments and reactions on a post |
| [`site/src/pages/index.astro`](site/src/pages/index.astro) | The index, with the newest note beside each post |
| [`site/scripts/stage-app.mjs`](site/scripts/stage-app.mjs) | Copies the server code into `dist/`, next to the pages in `dist/public/` |

When you add a post, add its file name to `posts` in `sp/shared.ts`. The build stops
if you forget.

## How it works

- **Live updates.** The `threads` table is public and holds one row per post with a
  changing stamp. The page subscribes to that row with `spacepress/client` and reads the
  thread again when the stamp changes. Without a push connection the client checks every
  2 to 5 seconds, and pauses while the tab is hidden.
- **Readers.** Each browser keeps a random key. The server stores a hash of the key and
  the post, so rows from two posts can't be linked. Responses only say whether a comment
  or reaction is `mine`. Clearing site data or switching browsers starts a new reader, so
  a determined visitor can react more than once.
- **Retries.** A comment carries a submission ID. Sending it again returns the first
  result. A reaction sends the state the reader wants, so repeating it changes nothing.
- **Limits.** Each address can send 10 comments and 30 reactions a minute. Names take
  40 characters and comments take 600.

## Moderate comments

Comments appear right away. Sign in to the Space as an editor and open `/moderate` to
hide, show or delete them.
Delete the `<example-notice>` element from the form before using this example for a real site.

## Run it

```sh
cd site
bun install
npx --yes spacefast@0.19.0 dev
```

The CLI prints two addresses. Open the `astro` one in two browsers and comment in one of
them.

Astro's dev server doesn't serve `/moderate`. To open it and test the server rules, build the
site and serve the result:

```sh
bun run build
npx --yes spacefast@0.19.0 dev --dir dist --port 4173
```

Then run `npm test` from `site/` in a second terminal.

After changing a table or an action, run `npm run generate` and commit
`src/_generated/`. It needs a full checkout of this repository.

## Publish

```sh
cd site
bun install
bun run build
npx --yes spacefast@0.19.0 publish dist --wait
```

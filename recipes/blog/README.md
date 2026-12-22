# Margins

[Open the live site](https://blog.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fblog) or [start from the prompt](./prompt.md).

A writing and dev blog for a fictional frontend engineer (Mara Ellison), built as
a real, minimal **Astro** project using Markdown content collections. The
homepage is typeset like a book's table of contents: each post's title, a dotted
leader, its date and links to its own sections. Pointing at a post shows its
opening sentence in the left margin. Articles share that grid, with the post's
sections in the margin and Shiki-highlighted code. There is an all-tags page set
like a back-of-the-book index, a page per tag, an about page, and an RSS 2.0
feed at `/rss.xml` that feed readers auto-discover. Type is Source Serif 4 and
Source Sans 3 in black, white and link blue. A header toggle switches to a dark
theme, persisted in `localStorage` and applied before first paint. Ships with
six posts mixing essays and code.

The site lives in [`site/`](./site/) and builds with `bun install && bun run
build` to a fully static `dist/` (no SSR, no adapter, nothing at request time
beyond `astro build`). `prompt.md` is the copy-paste prompt that recreates the
whole site from a few answers and publishes it live to Spacefast.

## Build

```bash
cd site
bun install
bun run build   # → dist/
```

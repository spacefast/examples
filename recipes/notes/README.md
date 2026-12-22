# Glasshouse

[Open the live site](https://notes.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fnotes) or [start from the prompt](./prompt.md).

A **digital garden**, a personal site of interlinked notes that grow over time,
built as a real Astro project (`site/`) that compiles to static HTML with no server
or database. The home page is the link graph, drawn as a glasshouse in
cross-section with one plant per note.

Notes live as Markdown files in `site/src/content/notes/` (an Astro content
collection). Each carries a growth status (planted, growing or evergreen), a planted
date, a last-tended date, and a summary. Inside the prose, references to other notes
use `[[wiki link]]` syntax:

- A small **remark plugin** (`site/src/lib/remark-wikilinks.mjs`) rewrites
  `[[Evergreen notes]]` and `[[Atomic notes|small notes]]` into real internal links
  at build time.
- `site/src/lib/garden.ts` walks every note to compute the reverse direction, the
  "Linked from" list on each page, and lays out the glasshouse: left to right by
  planted date, height by growth stage, one leaf per link.
- `site/src/components/Glasshouse.astro` draws it as static SVG, plus a list version
  with the same links for phones. The browser only traces links on hover and focus.
- A **filter** above the graph searches titles, summaries, and body text (`/` to
  focus, `Enter` to open the best match, `Esc` to clear). The full index below sorts
  by recently tended or growth stage.

The garden's example content is ten linked notes on
note-taking, memory, and tending ideas (evergreen notes, atomic notes, the
Zettelkasten, spaced repetition, learning in public, and so on).

## Run it

```bash
cd site
bun install
bun run dev      # local dev server
bun run build    # static output in site/dist/
```

`prompt.md` is the copy-paste prompt that recreates this site, personalised to your
own topic and starter notes, and publishes it live to Spacefast.

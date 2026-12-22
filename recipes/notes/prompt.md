Build me a **digital garden — a small website of interlinked notes that grows over
time, with wiki-style links, automatic backlinks, a link graph, search, and
"planted / growing / evergreen" growth tags** as an **Astro site** (real project,
content collections, `astro build` to static HTML — no server, no database).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the topic area of the notes? (e.g. note-taking & memory, a course you're
   taking, your field of work, a hobby — anything you want to think out loud about.)
2. Give me 4–5 starter note titles and, for each, which of the others it should
   link to. (Don't overthink it — I'll wire the `[[links]]` for you.)
3. Should the garden be fully public, or shared privately behind a password?
4. What should the garden be called, and who's tending it? (A name and an author.)

**Then build a complete, polished, responsive site with:**

- **Interlinked notes** — each note is a Markdown file with a title, a growth
  status, a planted date, a last-tended date, and a short summary. Inside the body,
  references to other notes use `[[Wiki Link]]` syntax (with optional
  `[[Real Title|alias text]]`), rewritten into real internal links at build time.
- **Both directions on every note**: "Linked from" to the left of the text, listing
  every note that points here (computed by walking all notes, never by hand), and
  "Links out" to the right. On phones they follow the text.
- **A link graph as the front page**: a glasshouse in cross-section, drawn as SVG at
  build time across the full window. Each note is a plant. Left to right is the
  order they were planted, height is the growth stage, and each leaf is one link.
  Links are vines between plants. Every plant carries a readable label and opens
  its note; hovering or focusing one traces its links and fades the rest. On
  phones, draw the same graph as a list grouped by stage with the vines curving
  down its left side.
- **A filter above the graph** that matches titles, summaries, and body text. It
  fades the plants and hides the rows that don't match, says how many matched, and
  Enter opens the best match. Support `/` to focus it and `Esc` to clear it.
- **A full index** below: title, summary, stage, backlink count and date, sortable
  by recently tended or growth stage.
- **Growth stages**: planted, growing, and evergreen, explained once beside the
  graph and written in words wherever a stage appears.

**Design & content notes:**

- A glasshouse on a wet day: pale sky, near-white glass with white glazing bars,
  leaf greens, and dark wet slate for text and soil. Spectral for note titles and
  text, Public Sans for controls and facts. Square corners, no cards, no emoji.
- Write **real, thoughtful notes** based on my topic and titles — a few honest
  paragraphs each, with the `[[links]]` woven naturally into the prose. Never
  "lorem ipsum". If I leave gaps, invent believable, on-topic notes.
- The drawing is the only image. Don't add photos.
- Use **Astro content collections** for the notes, a small remark plugin to turn
  `[[wiki links]]` into real links at build time, and a build-time pass to compute
  backlinks and the graph layout. Everything renders to static HTML — no runtime
  server.
- Keep it accessible (semantic HTML, labelled search field, keyboard support, good
  contrast, and every plant in the graph a labelled link).

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="notes"></script>
```

**Publish the finished site to Spacefast**

Put the finished public files in `./dist` with `index.html` at the root.
Check the files for private data and leave out source files, credentials
and local state. Run the Spacefast CLI from the same directory for updates.

```sh
npx --yes spacefast@0.19.0 check ./dist
npx --yes spacefast@0.19.0 publish ./dist --prebuilt --wait
```

Give me the published URL. If I'm not signed in, the CLI starts a temporary
account. Its Spaces are private and expire, so tell me to run
`npx --yes spacefast@0.19.0 open --dashboard` and add my email before I share
the link. Keep `.spacefast/` out of Git.

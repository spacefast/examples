Build me a **typographic home and archive for my curated weekly newsletter** as a
small set of plain HTML & CSS pages (no build step, no framework). It should list
every numbered issue with a one-line blurb and render past issues as clean, readable
web pages with a one-line subscribe form inside the letter.

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the newsletter's name and a one-line tagline?
2. What topic or niche does it cover?
3. Who's the author, and what's their short bio?
4. Give me 2–3 recent issue titles with a sentence of what each covered.

**Then build a complete, polished, responsive site with:**

- A **home page that is the latest issue**, in full. A small masthead with the
  name, one plain sentence about the letter and the links, then straight into the
  issue. No landing-page hero and no feature list.
- A **subscribe strip**: one line (prompt, email field, button) printed on a strip
  of coloured paper that lies across the page after the opening paragraphs, with
  one end cut at an angle. The confirmation replaces the form on the same strip.
  Use the same strip on every page.
- An **issue archive**: a reverse-chronological list of a dozen or so numbered
  issues, each with its number, title, one-line summary and date. The issues you
  can read in full sit on coloured strips; the rest are plain rows that don't
  look clickable.
- **Issue pages** (write out the recent ones in full): a very large title, a
  one-sentence summary, number, date and reading time, a drawing, a short essay, a
  "Five links" list with a sentence on each, and a "Tool of the week" section.
  Add newer/older links between issues.
- An **about page** with the bio, why the letter exists, and one drawing that
  explains its name.
- A **subscribe page** with the strip first, then plain answers on how often it
  goes out, how the address is used, and how to leave.

**Design & content notes:**

- White page, near-black ink, and one paper colour (a soft green) used only for
  the strips, the drawings and link underlines. One typeface, Newsreader: light and
  huge for issue titles, regular for reading. No boxes, no small labels above
  headings, no monospace.
- Cut the wordmark once, as if it went through a guillotine, with the lower piece
  slightly out of register.
- Write real, specific copy from my answers — never "lorem ipsum". Invent believable
  issue titles, link blurbs, and a plausible issue number and dates.
- Draw one wide SVG picture per issue from cut shapes in the paper colour, taken
  from what that essay is about (a folded strip, a row of corners going round, index
  cards on a desk). Give each a text alternative. Don't use stock photos.
- Work out sample issue dates from today, so the newest issue is always last
  Thursday's. Use fixed dates once real issues are published.
- The subscribe form should save each address: validate the email and show a
  confirmation naming the address once it is saved. Remember
  the subscriber so returning readers see the confirmed state.
- Keep it accessible (semantic HTML, a skip link, labelled fields, keyboard support,
  good contrast).

**Save every subscriber for real**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define a private table that only
  editors can read, and a public mutation that validates the fields, limits repeat
  calls and saves one row per submission ID.
- Post the form to `/wp-json/spacepress/v1/actions/<mutation>`. Show success only
  after a 200. On an error, keep what the visitor typed and say what went wrong.
  Give the form `method="dialog"`, so a click before the script loads can't put the answers in the URL.
- Give me an editor-only `/inbox` page and a CSV download.
- Don't promise an email unless you have set up sending. [The private inbox
  guide](https://spacefast.com/docs/guides/request-inbox) has working code.
- Test it with `npx --yes spacefast@0.19.0 dev`. Open `/index.html`, because this
  version shows a WordPress page at `/` locally. The published Space serves the
  homepage at `/`. Submit once signed out, find the row
  in `/inbox` as an editor, and check that a signed-out visitor can't open `/inbox`.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="newsletter"></script>
```

**Publish the finished site to Spacefast**

Keep the pages in `public/`, with `sp/` and `spacefast.config.ts` next to that folder.
Publish the project folder, so the pages and the form's server code go live together.
Check the files for private data and leave out credentials and local state.

```sh
npx --yes spacefast@0.19.0 check .
npx --yes spacefast@0.19.0 publish . --wait
```

Give me the published URL. If I'm not signed in, the CLI starts a temporary
account. Its Spaces are private and expire, so tell me to run
`npx --yes spacefast@0.19.0 open --dashboard` and add my email before I share
the link. Keep `.spacefast/` out of Git.

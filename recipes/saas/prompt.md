Build me a **marketing site for a B2B SaaS product** (a light landing page whose
main picture is the working product) as an **Astro site** (static, no SSR — just `astro build` to plain
HTML/CSS).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the product name and the one-sentence outcome it delivers (e.g. "plan, track, and ship product work in one place")?
2. Who is the target customer — what kind of team or role?
3. What are your 3–4 core features to highlight?
4. What should someone be able to try right on the page, and which keyboard shortcuts does it use?

**Then build a complete, polished, responsive site with:**

- A quiet sticky nav: logo, product, pricing, FAQ and a "Request early access" link.
- A compact hero: a one-line headline and a sentence on the left, an email signup with a
  visible label on the right.
- Straight below, at full page width, a **working issue list**, not a picture of one. It is
  grouped into In progress, Todo and Done. `J` and `K` move, `S` changes status, `P` cycles
  priority and `/` searches. Clicking works for all of it too. Filter by status, slide a row
  to its new group when it moves, and design the empty state with "Show all issues".
- **Features**, with short ruled lists of specifics: two side by side as text, then a cycle
  burndown and a quarter roadmap, each drawn from numbers in the data file.
- **Plans**: Free, Team and Enterprise as three ruled columns whose rows line up, each with
  its price, who it's for and what it includes.
- An FAQ with native `<details>`, then the signup again and a one-line footer.

**Design & content notes:**

- Light, calm and blue. Pale blue-white page, deep blue-grey ink, one tide-line blue. One
  typeface, Instrument Sans.
- The name gives you the one flourish: a **tide line**, a single row of waves. In the list,
  finished issues sit in the water below it, so the water rises as people close issues. Use
  it once more where the page ends. No gradients, badges, icon tiles or floating cards.
- Keep the shortcut keys from firing while someone types in a field. Move focus with the
  selected row, and announce changes in a live region.
- Use realistic content based on my answers, with believable issue titles and numbers that
  add up. Don't invent customers, logos, quotes, ratings or certifications.
- Put copy and chart numbers in one data file and split the list, charts and signup into
  their own components.
- Keep it accessible: labelled fields, visible focus, AA contrast, 44 px targets, reduced
  motion, and a layout that works at 320 px.

**Save every signup for real**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define a private table that only
  editors can read, and a public mutation that validates the fields, limits repeat
  calls and saves one row per submission ID.
- Post the form to `/wp-json/spacepress/v1/actions/<mutation>`. Show success only
  after a 200. On an error, keep what the visitor typed and say what went wrong.
  Give the form `method="dialog"`, so a click before the script loads can't put the answers in the URL.
- Give me an editor-only `/inbox` page and a CSV download.
- Don't promise an email unless you have set up sending. [The private inbox
  guide](https://spacefast.com/docs/guides/request-inbox) has working code.
- Build it, then test it with `npx --yes spacefast@0.19.0 dev --dir dist`. The project's
  own dev server doesn't serve `/inbox`. Open `/index.html`, because this
  version shows a WordPress page at `/` locally. The published Space serves the
  homepage at `/`. Submit once signed out, find the row
  in `/inbox` as an editor, and check that a signed-out visitor can't open `/inbox`.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="saas"></script>
```

**Publish the finished site to Spacefast**

Build the pages into `./dist/public`, then copy `sp/` and `spacefast.config.ts` into `./dist`.
Publish `./dist`, so the pages and the form's server code go live together.
Check the files for private data and leave out credentials and local state.

```sh
npx --yes spacefast@0.19.0 check ./dist
npx --yes spacefast@0.19.0 publish ./dist --wait
```

Give me the published URL. If I'm not signed in, the CLI starts a temporary
account. Its Spaces are private and expire, so tell me to run
`npx --yes spacefast@0.19.0 open --dashboard` and add my email before I share
the link. Keep `.spacefast/` out of Git.

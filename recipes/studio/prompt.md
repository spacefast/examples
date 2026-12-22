Build me a **portfolio site for my brand &amp; web design studio** as a vanilla-JS app
(no build step, no framework — just `index.html`, `styles.css`, and a little `app.js`).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the studio name and your one-line positioning?
2. What disciplines do you offer (branding, web, motion, packaging)?
3. Name 3–4 projects and their clients to feature as work.
4. What's the contact email and where are you based?

**Then build a complete, polished, responsive site with:**

- A short opening: the studio name, section links, one plain headline that says what we
  do and where, and one sentence about the studio. The first project must be visible
  without scrolling on a laptop.
- **Selected work, edge to edge.** Each project is a full-width field in that client's
  own colors with the work itself filling it, then the project name, a one-line
  description and the disciplines. Add buttons (All / Branding / Web / Motion) that
  filter the projects in JavaScript, with an empty state.
- **Draw the work** if I don't send images: SVG packaging with real labels, a website on a
  screen and a phone, a logo system, a poster, book covers. Give every client a
  different palette, a different style of lettering (converted to outlines, so the page
  loads no extra fonts) and a different idea. No mockup photos, no placeholders.
- One **case study** that opens in place under its project, with a short account and a
  before/after switch that changes the artwork.
- One motion project with a "Play the logo" button. Nothing moves until it is pressed.
- **Services** as a plain list with a one-line description each, and a **Studio** section
  with a paragraph and the team's names and roles.
- A **contact form** (name, email, project type, message) that shows an error under the
  field it belongs to and a personal confirmation once the inquiry is saved.

**Design &amp; content notes:**

- The studio is black on white with no accent color. All color comes from the clients.
  Gloock for headings and names, Epilogue for the rest. No cards, shadows, marquee,
  numbered lists or logo strip.
- Use realistic content based on my answers, never "lorem ipsum". Don't invent client
  quotes, awards or result numbers, and check that an invented client name doesn't
  belong to a real company.
- Keep it accessible (semantic HTML, labelled form fields, good contrast, keyboard
  support, a skip link, reduced motion) and comfortable at phone width.

**Save every inquiry for real**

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
<script src="https://spacefast.com/badge.js" data-example="studio"></script>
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

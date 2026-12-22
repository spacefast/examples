Build me an **elegant multi-section wedding website** as an **Astro site** (a real
minimal Astro project — `package.json`, `astro.config.mjs`, `src/pages/index.astro`,
small components, no SSR adapter — that builds to static files with `astro build`).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What are both your names, your wedding date, and the venue/city?
2. Where and when are the ceremony and reception, and is there a dress code?
3. Where should guests stay/fly into, and do you have a hotel block?
4. Which registry links should we include, and what meal options should the RSVP form offer?

**Then build a complete, polished, responsive site with:**

- A full-bleed **hero** with our names, the date, the venue, and a **live countdown**
  that ticks down to the exact ceremony date/time (and switches to a sweet "We're
  married!" message once the date has passed).
- A sticky top **nav** that smooth-scrolls to each section, collapsing to a hamburger
  menu on mobile, with an always-visible RSVP button.
- **Our Story** — how we met, the proposal, told as a vertical timeline with a few
  dated milestones and a portrait photo.
- **The Details** — ceremony and reception times, the venue name and address with an
  "Open in Maps" link, and a dress-code note.
- **Travel & Stay** — nearest airports, the hotel room block (with a booking code and
  cutoff date), and directions/parking/shuttle info.
- **Photo gallery** — a tidy mosaic of 5–6 images with good `alt` text.
- **Registry** — a few linked registry cards (store registries plus a honeymoon fund),
  each with a short personal note.
- **RSVP form** — full name, email, accept/decline, guest count, meal preference, and
  a song request. It must **validate** (required fields, real email), reveal the
  meal/guest/song fields only when someone is attending, and show a warm **success
  state** that echoes their choices. Show it only after the reply is saved.
- **FAQ** — an accordion answering plus-ones, kids, parking, weather, and the RSVP
  deadline.
- A **footer** with our names, the date, and our hashtag.

**Design & content notes:**

- Warm editorial wedding aesthetic: ivory/cream background, deep olive green, a
  terracotta accent, and thin gold rules. An elegant serif (e.g. Cormorant Garamond)
  for headings paired with a clean humanist sans (e.g. Mulish) for body. Generous
  whitespace, a quiet ornament divider, subtle hover motion.
- Use realistic content based on my answers — never "lorem ipsum". Invent believable
  copy: a real story, plausible travel logistics, specific meal names, real FAQ
  answers.
- Use real images. Pull free photos that fit, e.g. from Picsum
  (`https://picsum.photos/seed/our-wedding-1/1200/800`, varying the seed per image) or
  real Unsplash direct URLs (`https://images.unsplash.com/...`) matching terms like
  _engaged couple vineyard golden hour_, _outdoor wedding ceremony arch string
  lights_, _wedding table setting florals candles_, _couple holding hands walking
  countryside_ — with descriptive `alt` text.
- Keep dependencies minimal (just `astro`). Put all the wedding content in one
  `src/data/wedding.ts` file so a single edit updates the whole site. RSVPs are
  saved on the server.
- Keep it accessible (semantic HTML, labelled form fields, keyboard support, visible
  focus, good contrast) and mobile-first.

**Save every RSVP for real**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define a private table that only
  editors can read, and a public mutation that validates the fields, limits repeat
  calls and saves one row per submission ID.
- Post the form to `/wp-json/spacepress/v1/actions/<mutation>`. Show success only
  after a 200. On an error, keep what the visitor typed and say what went wrong.
- Give me an editor-only `/inbox` page and a CSV download.
- Don't promise an email unless you have set up sending. [The private inbox
  guide](https://spacefast.com/docs/guides/request-inbox) has working code.
- Test it with `npx --yes spacefast@0.19.0 dev`: submit once signed out, find the row
  in `/inbox` as an editor, and check that a signed-out visitor can't open `/inbox`.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="invitation"></script>
```

**Publish the finished site to Spacefast**

Build the pages into `./dist` and copy `sp/` and `spacefast.config.ts` beside them.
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

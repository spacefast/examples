Build me a **calm, image-first portfolio for a landscape & travel photographer** as a
small static **Astro site** (no SSR, no adapters — just `astro build`).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the photographer's name and one-line specialty (e.g. landscape, weddings, editorial)?
2. What are 3–4 photo series you want as galleries, and their names?
3. What's your contact email, and do you want to link a social profile?
4. Do you sell prints, or is this portfolio-and-inquiry only?

**Then build a complete, polished, responsive site with:**

- **One photograph per screen, edge to edge.** Give each photo a `tone`, a colour picked
  from the photo itself. The caption strip, the empty space around the photo and the
  top bar all take that tone, and the text switches to black or white to stay readable.
- A **home page** with the first photo of each series filling a screen, its title,
  place, year and number of frames underneath, linked to the series. Set the
  photographer's name very large over the first photo, with the specialty and home base.
- A **page per series** (`/series/<slug>`): title and blurb above the first frame, then
  one frame per screen with a number and caption. The top bar holds "Frame 2 of 8",
  previous and next buttons, and a "Contact sheet" button. Left and right arrow keys move
  between frames. The contact sheet shows every frame at once on black; Esc closes it.
- An "Inquire about this print" link on each frame that opens the contact form with the
  topic and print title filled in.
- An **About** page: bio in the photographer's voice beside a portrait.
- **Prints**, if I sell them: one photo shown at each size, drawn to scale against the
  others, with prices.
- A **Contact** section: a validating form (name, email, topic, message) that confirms
  once the message is saved, plus an email address.

**Design & content notes:**

- The photos are the only colour. No site palette, cards, rounded corners or gradients.
- Cormorant Infant for the name and titles, Jost for captions and everything else.
- Use realistic content based on my answers, never "lorem ipsum". Don't invent clients,
  awards or press.
- Use my photos, or free ones from Unsplash or Pexels that show the subject of the
  series. Look at each photo before you use it, and describe what is in it in the `alt`
  text. Don't give an invented name to a person in a stock photo.
- Keep all the content (photographer, series, photos, about, prints) in a single
  `src/data/portfolio.ts` file so one edit updates the whole site. Use Astro's
  `getStaticPaths` to generate one page per series.
- Keep it accessible (semantic HTML, labelled form fields, keyboard support, good
  contrast). Lazy-load below-the-fold images; preload the hero.

**Save every message for real**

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
<script src="https://spacefast.com/badge.js" data-example="photos"></script>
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

Build me an **wedding invitation website** as an **Astro site** (a real
minimal Astro project — `package.json`, `astro.config.mjs`, `src/pages/index.astro`,
small components, no SSR adapter — that builds to static files with `astro build`).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What are both your names, your wedding date, and the venue/city?
2. Where and when are the ceremony and reception, and is there a dress code?
3. Where should guests stay/fly into, and do you have a hotel block?
4. What should guests know about gifts, and what meal options should the RSVP form offer?

**Then build a complete, responsive site that is a real folded card:**

- The page arrives as the **folded card**: a drawn cover with our first names, the date
  and the city. After a moment it swings open once, like paper, to two facing pages. On a
  phone it lifts open like a tent card. A button under it opens and closes the card again.
- The **left page** is the invitation: our full names, the day, the time, the venue and the
  number of days to go.
- The **right page** is the **reply**: accept or decline, full name, email and an optional
  note. Accepting reveals the number of guests, the meal and a song request. Check the
  required fields, and show a success message that repeats the choices only after the reply
  is saved.
- Below, the **insert cards** that come in the same envelope, each a different size: the
  day hour by hour with the dress code, travel and stay (address, maps link, room block
  and cutoff date, shuttle, airports), our story in a few dated lines, gifts, and four
  questions that open one at a time.
- A single row of links at the top to the reply and each insert.
- After the wedding day, the card says "Married" with the date and thanks the guests, and
  the reply becomes a short form for leaving a note. Check the date again before sending.
  If it changed while the page was open, keep what was typed, say what changed and ask for
  the answer again. Save the wedding's date with each reply.

**Design and content notes:**

- Draw the cover in SVG from something that belongs to the venue. For a vineyard, that is
  a vine with leaves and bunches of grapes, slightly soft, as if seen through vellum.
- Colours from the same place: grape skin behind the card, vellum for the paper, sage for
  one insert. Italiana for names and headings, Gowun Batang for everything else. Centre
  the text and keep it short. No photos unless I give you ours, no labels above headings.
- Use realistic content based on my answers, never "lorem ipsum". Use made-up hotel names
  if I don't give you one, and never link to a shop registry I didn't name.
- Put all the content, the date and the reply deadline in one `src/data/wedding.ts` file.
  Work out the weekday, the days to go and the "after" state from that date and the
  venue's time zone in the browser.
- Keep dependencies to `astro`. The page must read fine without JavaScript, with the card
  open. Label the fields, support the keyboard, keep pages that are folded away out of the
  tab order, keep AA contrast, and skip the opening under `prefers-reduced-motion`.

**Save every RSVP for real**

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
<script src="https://spacefast.com/badge.js" data-example="invitation"></script>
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

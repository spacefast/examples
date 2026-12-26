Build me a **one-page website for my neighborhood community garden** as plain HTML &
CSS with a touch of vanilla JavaScript (no build step, no framework — just an
`index.html`, a stylesheet, and a small script).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the garden's name and which neighborhood or street is it on?
2. What plot sizes do you rent and what's the annual fee for each?
3. How many volunteer hours are members expected to contribute (e.g. 2 hours/month)?
4. What's the best contact email or person for the waitlist?

**Then build a complete, responsive one-pager that opens on a plan of the garden:**

- A short **opening**: the number of beds and the street as the headline, one sentence
  on who runs the garden, and nothing else above the plan.
- The **bed plan**, drawn to scale from above in HTML, CSS and SVG. Every bed sits where
  it really is, between the shed, the paths, the gate and the streets. A taken bed shows
  its crop. An open or seasonal bed shows its number and is a button. Mark accessible
  beds with an outline and explain every mark in a key with live counts. On a phone, turn
  the plan so each bed stays at least 44 px tall.
- The **request form** beside the plan (name, email, street or block, preferred size,
  optional note). Choosing a bed puts its number, size, price and season in the form
  heading and on the button. Without a choice the same form joins the waitlist for the
  first bed available. On a phone, choosing a bed shows a bar that leads to the form.
- **Plots and pricing** as four rows, one per size: a small drawing at the right
  proportions, the dimensions, one sentence and the yearly fee. Under it, what every plot
  includes, how beds are given out, and a note about a scholarship fund.
- **Workdays and events** in one list, sorted by the next date. Work out each date in the
  browser from its rule ("second Saturday", "fourth Saturday in March"), so nothing on
  the page is ever in the past. Beside it, the volunteer hours members owe.
- **About**: how the lot became a garden and who coordinates the plots, with one photo.
- **Six rules** as a plain two-column list.
- **Photos across the seasons**, each labelled with its month. Tapping one opens it larger
  with previous, next, Esc and arrow keys.
- **Find us**: the address, gate access, parking, a small drawn street map and a "Get
  directions" link.

**Design and content notes:**

- Colours from a seed packet on white: beet for the form and headings, marigold for
  seasonal beds and buttons, pea green for the plan. Young Serif for headings, Karla for
  text. No cards, no labels above headings, no emoji.
- Spend the drawing on the plan and keep the rest to lists and tables.
- Use realistic content based on my answers, never "lorem ipsum".
- Use a few free photos from Pexels or Unsplash. Open each one first and check that it
  shows a garden, seedlings or a harvest, then describe what is in it in the `alt` text.
- No build step: `index.html`, `styles.css`, `app.js`, and `beds.js` with the plan as data.
- Label every field, support the keyboard in the plan, form and photo viewer, keep AA
  contrast and respect reduced motion.

**Save every waitlist signup for real**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define a private table that only
  editors can read, and a public mutation that validates the fields, limits repeat
  calls and saves one row per submission ID.
- Post the form to `/wp-json/spacepress/v1/actions/<mutation>`. Show success only
  after a 200. On an error, keep what the visitor typed and say what went wrong.
  Give the form `method="dialog"`, so a click before the script loads can't put the answers in the URL.
- Save the bed number with a request. Keep bed changes in a second private table, and add
  one public query that returns only each bed's number, status and whether someone
  has asked for it. It must never return a name, an email or a note.
- Check initial availability and editor updates on the server before accepting a request. If the plan fails to load, offer a retry and keep the general waitlist open.
- If the server rejects a taken bed, clear the choice and keep the visitor’s details. If the connection drops, retry the same submission ID so the visitor can confirm a saved request without joining twice.
- Give me an editor-only `/inbox` page, where I can also mark a bed taken, open or
  seasonal, and a CSV download.
- Don't promise an email unless you have set up sending. [The private inbox
  guide](https://spacefast.com/docs/guides/request-inbox) has working code.
- Test it with `npx --yes spacefast@0.19.0 dev`. Open `/index.html`, because this
  version shows a WordPress page at `/` locally. The published Space serves the
  homepage at `/`. Submit once signed out, find the row
  in `/inbox` as an editor, and check that a signed-out visitor can't open `/inbox`.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="garden"></script>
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

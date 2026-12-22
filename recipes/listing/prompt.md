Build me a **single-property listing microsite for a home that's for sale** as a
Vite + React app.

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the property address, list price, and beds/baths/square footage?
2. What are 4–6 standout features (e.g. "chef's kitchen, ocean-view primary suite, pool")?
3. Who's the listing agent — name, brokerage, phone, email?
4. Roughly what neighborhood/lifestyle should the copy lean into?

**Then build a complete, polished, responsive site with:**

- A first screen with the address set large, city and state, price, beds / baths /
  sqft, a "Request a tour" button, and below that **one large photo beside the floor
  plan**. On phones the photo sits above the plan, both on the first screen.
- The **floor plan is the navigation**. Draw it as a real plan in SVG: thick outer
  walls, thinner inner walls, door gaps, window lines, light furniture outlines, stairs
  and the pool. Put a real button over every room and a switch for the levels. Selecting
  a room fills it with colour and shows its photo with the room name and level. If a
  room has no photo, say so and show the nearest one.
- Photos are never cropped. Previous and next buttons and the arrow keys step through
  the rooms. Selecting the photo opens it full screen; Esc closes it.
- A short intro in the agent's voice, then the standout features as plain text and a
  "Facts and features" table (bedrooms, baths, lot size, year built, garage, HOA).
- An **interactive payment estimate**: sliders for price, down payment and interest
  rate, plus a 15/20/30-year choice, updating one large monthly figure and its
  principal and interest / tax / insurance breakdown.
- A neighborhood paragraph with a Walk Score and distances to nearby places.
- A "Request a tour" form (name, phone, email, preferred date and time, notes) that
  confirms once the request is saved, beside the agent's contact details. Offer dates
  from tomorrow on.
- A footer with the MLS number and a "deemed reliable but not guaranteed / Equal
  Housing Opportunity" disclaimer.

**Design & content notes:**

- Sea glass `#cde1db` for the first screen, sand `#ecd9b4` for the selected room and the
  payment section, charcoal `#2a2e32` for walls and text, white elsewhere. Marcellus
  for the address, room names and headings, Mulish for the rest. No cards, shadows or
  icons.
- Use realistic content based on my answers — never "lorem ipsum". Invent believable
  copy, room names, neighborhood landmarks, and an MLS number.
- Use my photos, or free ones from Unsplash or Pexels that show the right room. Look at
  each photo before you use it, and describe what is in it in the `alt` text.
- Keep all the listing content in one `data.js` module so the site is easy to
  re-skin for another property. The calculator runs in the browser and
  tour requests are saved on the server.
- Mortgage math: monthly P&I from the standard amortization formula; estimate tax
  (~1.18%/yr of price) and insurance (~0.35%/yr) so the total is realistic.
- Keep it accessible (semantic HTML, labelled form fields, keyboard support for the
  lightbox, good contrast) and mobile-first.

**Save every tour request for real**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define a private table that only
  editors can read, and a public mutation that validates the fields, limits repeat
  calls and saves one row per submission ID.
- Post the form to `/wp-json/spacepress/v1/actions/<mutation>`. Show success only
  after a 200. On an error, keep what the visitor typed and say what went wrong.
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
<script src="https://spacefast.com/badge.js" data-example="listing"></script>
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

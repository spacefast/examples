Build me a **mobile-first website for my food truck whose centerpiece is a weekly schedule on a painted map, with today's stop open** as a vanilla-JS app (single `index.html` plus `styles.css` and `app.js` — no build step, no framework).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the truck's name and cuisine / signature item?
2. What are 3–5 menu items with prices?
3. Where will you be each day this week (day, place, hours)?
4. A phone number and a catering contact email?

**Then build a complete, polished, responsive site with:**

- A **painted map of the week** as the first screen: a hand-drawn SVG of my city with the
  route as a road, a pin for each stop, and the truck parked at today's stop. No map
  service or API key.
- The **week as a list beside the map**, today first. The stop that is on now, or the
  next one, is open: its hours in words ("Open now until 3 PM", "Later today, 11 AM to
  3 PM"), the address and a **Get directions** button. Tapping a pin or a day opens that
  stop. Days off read as closed. Once today's stop has closed, move the truck and the
  heading to the next stop.
- A **Menu** as one side of the truck: tacos biggest with their photo, then burritos and
  bowls, sides and drinks. Each item has a price and a one-line description. Mark
  vegetarian items (V).
- **Catering and private events**: price per person, minimum guests, what is included,
  and a quote form that refuses past dates and groups under the minimum, shows errors
  under the field they belong to and has a clear saved state, plus `mailto:` and `tel:` links.
- A footer with email and phone.

**Design & content notes:**

- It should look like the truck itself: painted sign lettering on two flat colours. Truck
  red (`#a91711`) and masa yellow (`#ffc629`) with thick black outlines. Bungee for signs,
  Archivo for reading. Square corners, no gradients, no emoji.
- Use realistic content based on my answers, never "lorem ipsum". Invent believable
  stops, menu copy and prices if I'm vague. Name public places, not real markets or
  events the truck has no deal with, and only link social accounts I gave you.
- Use one or two real food photos, for example from Unsplash. Open each one before you
  use it and write `alt` text for what it shows. Draw the truck and the map.
- Put the schedule as data in `app.js` (days indexed Sun=0 to Sat=6, open and close as
  minutes from midnight, and the pin position) and work out the time in the truck's own
  time zone. Build directions links with
  `https://www.google.com/maps/dir/?api=1&destination=`.
- Keep it accessible (semantic HTML, labelled fields, buttons for pins, visible focus,
  reduced motion) and mobile-first.

**Save every catering request for real**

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
<script src="https://spacefast.com/badge.js" data-example="foodtruck"></script>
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

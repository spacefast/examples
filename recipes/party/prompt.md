Build me a **themed party invite — a one-page site with the occasion, the details,
directions, and a real RSVP form** as an **Astro site** (a small static project, no SSR,
just `astro build` to a `dist/` folder).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the occasion, who's hosting, and what mood should the invitation set
   (playful, black-tie, backyard cookout, or something else)?
2. What's the date, time, venue, full address, and weather backup plan?
3. What should guests know about dress, food, gifts, parking, or accessibility?
4. Where should RSVPs go, and which details should the form collect (guest count,
   +1 name, dietary needs, song request, or a note when someone can't attend)?

**Then build a complete, responsive site that opens on the dance floor:**

- The **occasion** as one very large line, such as "Mia turns 30", with the date, time,
  venue and an "RSVP by {date}" button.
- Under it, a **dance floor** of tiles in perspective, edge to edge, drawn in SVG. The
  number or initial being celebrated shows in slightly lighter tiles. Every guest who says
  yes lights one more tile, starting with the ones in the number. Read the count from the
  server and print it under the floor. Tiles also light under a finger or pointer. If my
  occasion isn't a dance party, keep the idea and change the object: lanterns for a garden
  dinner, candles for a cake.
- The **RSVP form** straight after: two big accept and decline buttons, then name and email.
  Accepting asks for the guest count, a +1 name only when bringing someone, a dietary
  preference, allergies and a song. Declining offers a box for a note. After the reply is
  saved, show one lit tile per guest with a personal confirmation, and show it again on
  return until the date changes.
- **The night**: every start time set large, with what happens then. Beside it, short plain
  answers on dress, drinks, food, weather and gifts.
- **Getting there**: the venue, the address, written directions, a maps link and a simple
  drawing of the building that shows which door and floor.
- A quiet line with the days, hours and minutes until the doors open. After the party, the
  page thanks everyone and the form takes notes only.

**Design and content notes:**

- Night blue, tangerine and lilac, each used as a whole floor of colour. Unbounded, very
  heavy, for headings and times, Manrope for text. No confetti, no stock photos, no cards,
  no labels above headings.
- Use realistic content based on my answers, never "lorem ipsum".
- Keep the content, the date and the reply deadline in one `src/data/party.ts` file. Work
  out the weekday, the countdown and the "after" state from that date and the venue's time
  zone in the browser.
- Label the fields, support the keyboard, keep AA contrast on every colour, and drop the
  animation under `prefers-reduced-motion`.

**Save every RSVP for real**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define a private table that only
  editors can read, and a public mutation that validates the fields, limits repeat
  calls and saves one row per submission ID.
- Post the form to `/wp-json/spacepress/v1/actions/<mutation>`. Show success only
  after a 200. On an error, keep what the visitor typed and say what went wrong.
  Give the form `method="dialog"`, so a click before the script loads can't put the answers in the URL.
- Save the party's date with each reply. Check the date again before sending. If the page
  moved on to another date, or the party passed, while it was open, keep what was typed,
  say what changed and ask for the answer again.
- Add one public query for the dance floor. It returns the number of guests coming to that party and
  nothing else: no names, emails, songs or notes.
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
<script src="https://spacefast.com/badge.js" data-example="party"></script>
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

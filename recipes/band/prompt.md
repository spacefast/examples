Build me a **one-page website for my band that looks like a two-ink tour poster you
can play**, as a vanilla-JS app (a single `index.html` plus a small CSS and JS file,
no framework, no build step).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's your band name and genre, and the one-line vibe you want the hero to say?
2. What's your latest single or release, and where can people stream it (Spotify/Apple/Bandcamp links)?
3. List 3–5 upcoming shows (city, venue, date) — or say you have none yet and we'll show a "tour TBA" state.
4. Give me 2–3 merch items with names and prices, plus 3 song titles for the music section.

**Then build a complete, polished, responsive site with:**

- A slim top line: the band name on the left, section links on the right.
- The **track names as the poster**. Set each song title at the full width of the page,
  stacked, with thick rules between them. Each title is a button that plays the song.
  The current title turns pale with a dark outline and fills with ink from left to
  right as the song runs. On phones let the titles wrap to two lines.
- **One audio player** using a real `<audio>` element: play/pause, previous, next, a
  seek bar and elapsed/total time. It sits directly under the current title and docks
  to the bottom of the screen when the titles scroll away. Say so when a track won't load.
- One line about the release and a "Play album" button, plus links to the streaming
  pages I give you. Leave the links out if I don't have any.
- A tour poster: a drawing on one half and the dates on the other, each with city,
  venue and a ticket link. Include "Sold out" and "Few left" states. Once a date has
  passed, show "Played" instead of the link. If I have no shows yet, say so there.
- Merch (vinyl, tee, tote) with a drawing, description, price and a way to order.
- A mailing-list signup (first name + email) that validates, confirms once the signup
  is saved, and remembers the visitor on return.
- A short "About" with the member lineup, then booking, press and management contacts.

**Design & content notes:**

- Two inks on white paper and nothing else: sea green `#00594c` and fog `#c2d2d6`. Pick
  two other inks if they suit my band better. No gradients, shadows or rounded cards.
- Bowlby One for titles and names, Work Sans for everything else.
- Draw one emblem for the band as inline SVG and reuse it on the poster, the record
  sleeve, the shirt and the tote. No stock photos.
- Use realistic content based on my answers, never "lorem ipsum". Set example dates
  relative to today so they don't look expired.
- Keep it accessible: semantic HTML, labelled form fields, visible focus, 44 px touch
  targets, space to play and pause, reduced motion, and good contrast.

**Save every mailing-list signup for real**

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
<script src="https://spacefast.com/badge.js" data-example="band"></script>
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

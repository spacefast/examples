Build me a **marketing-and-schedule site for a one-day, single-track web development
conference** as an **Astro site** (static output, no SSR).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the conference name, tagline, and one-line theme?
2. What date is it, and in which city / at which venue?
3. Name 4–6 speakers with their talk titles (and companies, if you have them).
4. What are your ticket tiers and prices (e.g. Early Bird $199 / Standard $299)?

**Then build a complete, responsive site where the day itself is the picture:**

- The conference **name and year** as one very large line, then the date, city, one sentence
  on the format, a countdown to the first talk and a "Get tickets" button.
- Below it, a **horizon** drawn edge to edge in SVG and CSS for the real city: its skyline,
  bridge or hills. Left is the first door, right is the end of the party. The sky colour
  changes with the hour, and the sun follows its real arc for that date and place. Every
  session is a block along the bottom edge at its true time and length. Dragging across the
  scene, or using arrow keys on it, moves the sun and shows the session at that hour. On the
  day itself, start at the current time in the venue's time zone and name who is on stage.
- The **programme**: every session in order, grouped into morning, afternoon and evening.
  Beside each time, a slice of the sky at that hour. Talks get the title, speaker, role and
  abstract. Breaks get one line.
- A small **pattern for each talk**, drawn from its subject in a style that belongs to the
  city, such as tiles for Lisbon. Use the same pattern on the horizon and in the programme.
- **Tickets** as a table: name, price, what it includes and a link, with a sold-out state.
- The **venue** with address, map link, how to get there and three places to stay.
- **Questions** that open one at a time, beside a short **code of conduct** with a contact.
- An **email signup** for next year that says when it is saved, and a small footer with
  links to propose a talk or become a sponsor.
- After the day, the page says it has wrapped, closes tickets and points to the signup.

**Design and content notes:**

- Colours from the place and the hour. For Lisbon, azulejo blue to sunset peach with one
  lemon yellow. One family, Bricolage Grotesque, very heavy for the name and narrow for
  times. No cards, no labels above headings.
- Use the speakers, companies and sponsors I give you and nothing else. If I leave gaps, make
  up names that are clearly not real people or brands. Never add a real company as a
  sponsor or employer unless I named it. No stock photos of people as speakers.
- Keep all content, the date and the session times in one `src/data/conf.ts` file. Work out
  the year, the countdown and the "after" state from that date and the
  venue's time zone in the browser.
- Keep dependencies to `astro`. Label the fields, support the keyboard, keep AA contrast on
  every sky colour, and skip the sun's movement under `prefers-reduced-motion`.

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

**Add this exact line right before `</body>` (in your layout) so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="conference"></script>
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

Build me an **energetic landing page for a student hackathon** as a vanilla-JS app
(a single `index.html` plus `styles.css` and `app.js`, no framework, no build step).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the hackathon called and which school or org is hosting?
2. When does it start, and how long does it run (e.g. 36 hours starting Sat 10am)?
3. What are the prize amounts and any sponsor track names?
4. Who are your sponsors (a few names is fine)?

**Then build a complete, responsive site where the clock is the layout:**

- The first screen is a **race bib**: white, square, with four pin holes showing the colour
  behind it. In the middle, a large **dial** drawn in SVG with one segment per hour of the
  event, daylight hours in orange and night hours in black, and an arc for the hours when
  projects are built.
- Every item of the **schedule** stands beside the dial, joined by a line to its true time.
  Day one runs down the right side and day two climbs the left. Selecting an item, or a
  place on the dial, turns the hand to it and shows the details in the middle. On a phone,
  the dial comes first and the schedule follows as a full list.
- In the middle of the dial: a short headline, the dates and city, and the time until
  kickoff. During the event it shows the time until hacking begins, then until submissions
  close, and what is up next.
  After it, it says the event has ended, and the form becomes a waitlist for next year.
- **Prizes** as a table with the amounts very large. They must add up to the total I give.
- **Sponsors** as one line of type on the bib, plus a "Sponsor us" email link.
- **Questions** that open one at a time: experience, what to bring, cost, coming alone,
  travel and who can take part.
- A short **code of conduct** of our own, with an address for reports. Mention Major League
  Hacking, its badge or its code of conduct only if I say the event is a member.
- **Register**: name, email, school and experience. After it is saved, print the person's
  own bib with their first name set as large as it fits.

**Design and content notes:**

- Safety orange, black and white, nothing else. Unica One for headings, times and numbers,
  IBM Plex Sans for text. Square corners, no cards, no gradients, no emoji, no photos.
- Use the sponsors I name and nothing else. If I leave gaps, make up names that are clearly
  not real companies.
- Keep the date in one constant and work everything else out from it in the event's own
  time zone. If I give no date, use a yearly one, so the page never shows an expired event.
  Check the date again before sending the form. If the event ended while the page was open,
  keep what was typed and say what the button does now. Save the event's year and the list.
- No build step: `index.html`, `styles.css` and `app.js`. Without JavaScript the schedule,
  prizes and questions must still read.
- Make the schedule real buttons, label the fields, keep AA contrast and visible focus, and
  don't turn the hand under `prefers-reduced-motion`.

**Save every registration for real**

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
<script src="https://spacefast.com/badge.js" data-example="hackathon"></script>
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

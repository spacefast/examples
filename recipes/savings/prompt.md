Build me a **savings-goal calculator** as a vanilla-JS app (a single static site —
`index.html`, `styles.css`, `app.js` — no build step, no framework).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What are you saving for and how much do you need (e.g. $20,000 for a house down payment)?
2. By when do you want to reach it, and how much do you already have saved?
3. What annual interest/return rate should we assume (e.g. 4% HYSA, 7% investments)?
4. What currency, and a name/title for the goal to show on the page?

**Then build a complete, polished, responsive site with:**

- **A jar that is the calculator.** Draw a glass jar in SVG with a ruler in money
  up its left side and a dotted line at the goal. Fill it to the balance I'd have
  in the target month, in three layers: starting balance, contributions and
  interest, each labelled with its amount.
- The monthly amount in very large type, sitting at the level of the money. A
  round handle on that level can be dragged up and down, or moved with the arrow
  keys. Dragging changes the monthly amount and the date I'd reach the goal.
  Near the goal line it snaps to the exact amount needed. If a new rate lifts the
  balance past the top of the jar, stretch the ruler and keep my amount.
- One sentence under the jar, such as "Saving $416 per month reaches $20,000 by
  December 2029.", then how far that is from my target month, the weekly amount
  and the interest. A button goes back to the needed amount after I've dragged.
- A **goal form** beside it: goal name, target amount, starting balance, target
  month, expected annual return (0% cash, 4.5% savings, 7% investing or my own)
  and currency. Changing the goal recalculates the amount. Changing the return
  after a drag keeps my amount and moves the date.
- **Balance over time**: an area chart (inline SVG) up to the goal line with
  interest on top of contributions, and a sentence that reads out any month I
  point at.
- A **year-by-year table**: contributed, interest, balance and progress, with a
  marked row for the month the goal is reached.
- A **"Copy plan"** button that puts a text summary on the clipboard and shows
  the text to copy by hand if the browser refuses.
- A note that these are estimates, not financial advice, and stay in the browser.

**Design & content notes:**

- Banknote colors: pale pink page, white glass, deep green money, strong pink for
  interest. Print fine wave lines on the money like the engraving on a banknote.
  Bitter for figures and headings, Assistant for everything else. No photos,
  cards, coins or piggy banks.
- On phones the jar comes first and the form follows.
- Get the math exactly right. Contributions are end-of-month and interest compounds monthly:
  `FV = PV·(1+i)^n + PMT·((1+i)^n − 1)/i`, where `i` is the monthly rate and `n` the number of
  months. Solve that for `PMT` to get the required monthly contribution, rounded up to a whole
  amount, and invert it (solve for `n`) for the date. Handle a 0% rate, a starting balance that
  already meets the goal, interest alone reaching the goal, a month that has passed, an empty
  target and an amount that never reaches the goal.
- Use realistic content based on my answers, never "lorem ipsum", and format money with
  `Intl.NumberFormat`.
- Keep my inputs in `localStorage` so my plan is still here when I come back, and recompute
  everything as I type or drag.
- Keep it accessible: a real range input behind the handle that reads out the plan,
  labelled fields, visible focus, AA contrast and mobile-first layout.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="savings"></script>
```

**Publish the finished site to Spacefast**

Put the finished public files in `./dist` with `index.html` at the root.
Check the files for private data and leave out source files, credentials
and local state. Run the Spacefast CLI from the same directory for updates.

```sh
npx --yes spacefast@0.19.0 check ./dist
npx --yes spacefast@0.19.0 publish ./dist --prebuilt --wait
```

Give me the published URL. If I'm not signed in, the CLI starts a temporary
account. Its Spaces are private and expire, so tell me to run
`npx --yes spacefast@0.19.0 open --dashboard` and add my email before I share
the link. Keep `.spacefast/` out of Git.

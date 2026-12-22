Build me a **website for my retro arcade bar, with a playable mini-game as the hero**, as an **HTML5 canvas game** wrapped in a self-contained static site (a single `index.html` plus `styles.css` and a couple of small JS files — no build step, no framework).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the bar's name and era/theme (e.g. "'80s arcade, all-neon")?
2. Name a few signature cabinets/games you have on the floor.
3. What are 4–6 drinks on your draft/cocktail list?
4. Address, weekly hours, and any recurring event night (e.g. "Tuesday Tetris tournament")?

**Then build a complete, polished, responsive site with:**

- A **playable cabinet** in the first screen: an upright machine drawn in CSS with a
  marquee, a screen and a control panel. The game is a brick breaker on canvas. **Any key
  starts it**, or a tap on a phone. Give it a score line (score, high score, balls, wave),
  working panel buttons (left, right, launch, pause, sound off by default), keyboard, mouse
  and touch control, and a high score kept in `localStorage`.
- Beside the cabinet: the bar's name very large, the address and hours in one line, and
  **today's event**, worked out in the bar's own time zone.
- **The cabinets**, **Events** and **On tap** as full-width tables set like a high-score
  screen. Highlight today's event. On a phone each row stacks, with nothing hidden.
- One wide photo of the floor.
- **Hours and location**: hours with today marked, address, phone, email, a map link and
  the age policy.
- **Book the back room**: a request form (name, email, date, guests, notes) with errors
  under each field and a clear saved state.

**Design & content notes:**

- Blue-black tube (`#070b1c`), phosphor amber (`#ffb000`) for type, and one magenta
  (`#ff4f9e`) for what is on today and the launch button. Press Start 2P for scores only,
  Sometype Mono for everything else. No neon gradients, glow text, moving ticker or cards.
- Make the game fun: a smooth loop with delta timing, a bounce angle that depends on where
  the ball meets the paddle, a faster ball and narrower paddle each wave, and tougher
  bricks from wave 2. Reset the paddle on a new game. Pause when the game scrolls out of
  view, and never take keys from links, buttons or form fields.
- Use realistic content based on my answers, never "lorem ipsum". Don't name a real brewery
  or company as a supplier unless I told you to, and only link social accounts I gave you.
- Open every photo before you use it and write `alt` text for what it shows.
- No build step: `index.html`, `styles.css`, `game.js` and a small `ui.js`.
- Keep it accessible (semantic HTML, labelled fields, visible focus, keyboard support, good
  contrast, a link that skips the game, and `prefers-reduced-motion` respected).

**Save every party request for real**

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
<script src="https://spacefast.com/badge.js" data-example="arcade"></script>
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

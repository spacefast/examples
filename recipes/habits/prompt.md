Build me a **habit tracker that draws the past year as one ribbon** as a **Vite + React app** that saves everything in the browser (no backend, no accounts).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. Which habits do you want to track to start (e.g. Workout, Read, Meditate, Drink water)?
2. For each habit, is it daily or X times per week?
3. Which ink color should each habit have (green, orange, blue, violet, red, amber), or should we pick?
4. Whose tracker is this? A name or title for the top of the app.

**Then build a complete, responsive app with:**

- **Today** first: one full-width bar per habit. A bar is pale grey with a strip of the habit's ink at its left edge. Tapping it fills it with ink from left to right and marks the day done. Beside each bar show the current streak, longest streak and 30-day rate, and a Details button. Say how many are done.
- **Past 365 days** as **one continuous ribbon** drawn in SVG. It starts at today and winds back and forth down the page with round turns. Each habit is one strand along its whole length. Days done in a row are one unbroken run of ink and a missed day is a pale gap, so streaks can be seen. Put month names along it.
- Pointing at the ribbon names the day and how many habits were done. Selecting a day puts it in the bars above, where I can change it. Previous, next and Today buttons do the same. If the page is still open on today after midnight, move it to the new day. Leave any other day I picked where it is.
- **Habit details**: frequency, streaks, 30-day rate and total, that habit's own ribbon where selecting a day toggles it, a month calendar, Edit habit and Delete habit with a confirmation.
- An **add and edit form**: name, ink, every day or a number of times per week, and an optional icon.
- **Settings**: tracker title, week start (Monday or Sunday), light or dark theme, and reset with a confirmation.
- A designed empty state for no habits.

**Design and data notes:**

- White page, near-black text, pale grey for days not done, and one ink per habit. Color appears only where something was done. No cards, no flames, no progress ring, no cheering.
- Use Outfit for everything. The dark theme uses lighter versions of the same inks.
- To draw the ribbon, treat it as a line of straight rows joined by half circles. Turn a distance along it plus a sideways offset into a point, and draw every strand and gap from that one function. Recalculate when the width changes.
- Make the ribbon a single slider for the keyboard and screen readers: arrow keys move a day, Page Up and Page Down move 30, Home and End jump.
- The current streak includes today only once I've checked it off. Until then it stays alive from yesterday. Get the streak and rate math right.
- Start with a believable year of history so the ribbon is full, using my habit names. Save everything in `localStorage`.
- Keep it accessible: real buttons and labels, `<dialog>`, visible focus, AA contrast, 44 px targets, `prefers-reduced-motion`. Only React and Vite as dependencies.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="habits"></script>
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

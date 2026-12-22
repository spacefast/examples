Build me a **fully playable 2048 sliding-tile puzzle game** as a vanilla-JS app
(a single `index.html` plus a small CSS and JS file, with no framework or build step).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What tile theme or color palette do you want? (Default is enamel plates from bone through marigold to signal red on a deep green table. Describe your own if you like.)
2. What board size should it be? (Default is 4×4. 5×5 plays slower and easier, 3×3 is frantic.)
3. What's the winning tile? (Default is 2048. Pick 1024 for a quicker win or 4096 for a longer one.)

**Then build a complete, responsive game with:**

- A square **grid of wells** (sized from my board-size answer) cut straight into the table, with no frame around it. The board fills the short side of the screen: full width on a phone, full height on a desktop.
- **Tiles as stacked enamel plates.** A tile has one plate per doubling, so a 2 is one plate and a 1024 is ten. The edge under each tile shows the colours of every plate it was built from, taller stacks throw a longer shadow, and the whole board reads as terrain.
- **Arrow keys, WASD and touch swipe.** Tiles slide as far as they can. A swipe counts as soon as its direction is clear, and a fast second key finishes the first move instead of being ignored.
- **Merging:** two tiles with the same number become one tile of double the value, and a tile can only merge once per move (so `2 2 2` becomes `4 2`, never `8`).
- A **score** that rises by the value of each merge, a **best score**, the **highest tile** and a **moves** count. A small "+N" appears beside the score on each merge.
- **Animation that explains the move:** tiles slide with CSS transforms, a new plate drops into its well, and a merged tile lands from slightly higher up.
- A **win panel** at the winning tile with "Keep going" and "New game", and a **game-over panel** when no moves remain. On game over the tiles lose their colour.
- **New game** and a one-step **Undo**. Undo also brings back a game you replaced by accident.
- After every move, a new `2` (sometimes a `4`) appears in a random empty well.
- The game in progress and the best score are saved in `localStorage` and restored on the next visit.

**Design notes:**

- Use Rubik for everything, with heavy numbers. The table is deep green `#0d3b2c`, the text is bone `#f4eddd`, and the tiles climb from bone through marigold and orange to signal red, then oxblood past 2048. Honour my palette answer if I gave one.
- On a wide screen put the score and buttons left of the board and a tall sample pile on the right: one plate per tile from 2 to the goal, dashed until this game has reached it. On a phone put the score above the board and the buttons below.
- No images, no boxed score cards and no page title bigger than the score.
- Use plain HTML, one CSS file and one JS file with no build step.
- Keep the board size, winning tile and plate colours as constants at the top of the script, so my answers map to real config.
- Make it accessible: a focusable board with a visible focus ring, keyboard play throughout, spoken score updates, `prefers-reduced-motion` support, AA contrast and 44 px targets.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="2048"></script>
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

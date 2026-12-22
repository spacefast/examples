Build me a **generative flow-field drawing tool**, a single full-window canvas where
hundreds of lines follow a Perlin-noise field and pile up into a drawing I can tune,
reseed and export, as a **plain HTML & CSS + vanilla-JS
app** with no build step (a single `index.html` plus a couple of `.js`/`.css` files,
zero dependencies).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What should the toy be called, and what palette mood do you want: sunset warm, ocean cool, monochrome ink, or pastel?
2. What background: light paper, deep black, or a soft gradient?
3. How busy should the default piece feel (sparse and elegant vs. dense and painterly)?
4. Should pieces keep evolving, or settle into a finished still I can export?

**Then build a complete, responsive site with:**

- A full-window canvas. Draw a few hundred steps before the first frame, so the page
  opens on a drawing and never on a blank screen, then keep drawing with
  `requestAnimationFrame`.
- One thin bar at the top with the name, the seed, New seed, Pause, Clear, Save PNG and
  Controls. It slides away after a few seconds without input and returns on any
  movement, tap or key.
- **Controls** that open as a tray under the bar and stay closed at first: palette,
  backdrop (paper, ink, dusk), density, speed, stroke, scale, auto-evolve and Load seed.
- A **seed** that drives both the field and where every line starts, so the same seed,
  settings and window size give the same drawing. Keep it in the URL hash. Clicking it
  copies the link.
- **Save PNG** with the seed in the file name.
- **Auto-evolve** on: the field drifts and old lines fade into the paper so it never
  clogs up. Off: the drawing finishes and stops.

**Design and drawing notes:**

- The drawing carries all the color. The bar and tray use the same paper as the canvas
  with ink-colored text and a ruled edge, and they change with the backdrop. No glass
  panels, shadows or accent color.
- Use Syne for the name and buttons and Syne Mono for the seed and values.
- Default to light paper. Choose each line's color from where it starts, using a second
  slow noise, so the palette falls into regions. Use `multiply` on paper and `screen` on
  dark backdrops, and give single strokes enough strength to see.
- Offer six palettes: Sunset, Ocean, Mono, Pastel, Ember, Aurora. Show them as plain
  color bands.
- Save the settings in `localStorage`.
- Keyboard: Space pauses, R makes a new seed, S saves, C clears, Esc closes the controls.
- With `prefers-reduced-motion`, show a finished still and only animate after Resume.
- Label every control, keep visible focus, AA contrast and 44 px targets. On phones the
  buttons sit in a second row and the controls become one scrolling column.
- No images and no build step.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="generative-art"></script>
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

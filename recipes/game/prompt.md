Build me a **playable brick-breaker game set in a dark room** (paddle, bouncing ball, bricks, falling power-ups, several levels) as an **HTML5 canvas game**. It is a static site with no build step.

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What should the game be called?
2. What should the light do: split into a full spectrum, or stay one color?
3. How many levels should the first run have (e.g. 5), and should difficulty ramp by speed, brick rows, or both?
4. Name 2 or 3 power-ups you'd like, or use the defaults: multi-ball, wide paddle, slow ball, laser, extra life.

**Then build a complete, responsive game with:**

- **The ball as the only light source.** The room is pure black. Bricks and side walls are almost invisible until light lands on them. Near the ball the light is white, then it splits by distance into red, orange, yellow, green, blue and violet. Each paddle hit sends a ring of light up the wall, so the player gets a look at what is left. A breaking brick flashes and lights its neighbours. Laser shots carry a small light.
- To draw it: keep the brick shapes on one offscreen canvas, add up radial gradients for every light on a second one, then keep only the light that falls on a shape (`destination-in`).
- **Bricks that show their strength** as horizontal bars, one bar for each hit they still need, up to three.
- A **start screen** where the game's name is built from bricks and lit by a ball bouncing around it, with Play and How to play.
- **Falling power-ups** caught with the paddle: multi-ball (three balls, six at most), wide paddle for 12 seconds, slow ball for 8 seconds, laser for 10 seconds, extra life up to 6. Show the seconds left.
- **Levels** with distinct layouts and a faster ball each time. Three lives. Breaking several bricks before the ball returns to the paddle raises the points.
- **Pause**, **level cleared**, **game over** and **all levels cleared** screens with score and best score. Pause by itself when the window loses focus.
- A **how-to-play dialog** with the controls and power-ups.

**Design and play notes:**

- Use Tektur for all text. Black, white and plain rectangles only. Color appears only where light lands. No glow around text, no scanlines, no panels with borders around the score.
- The field fills the window. Use a wide field on a desktop and a tall one on a phone, with a bigger ball and paddle on small screens.
- Keyboard (arrow keys or A and D, Space to launch or fire, P to pause, M to mute), mouse, touch drag, and three on-screen buttons on touch screens.
- Move the ball in small steps so it never passes through a brick, and never let it get stuck bouncing sideways.
- Short sounds from the Web Audio API with a mute button. No audio files and no images.
- Save the best score in `localStorage`.
- With `prefers-reduced-motion`, keep the bricks dimly lit all the time and drop the rings, flashes and shake.
- Use real buttons and a `<dialog>`, visible focus, and 44 px targets.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="game"></script>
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

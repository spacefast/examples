Build me an **explorable pixel-art portfolio — a little room I can walk around where
each object reveals part of my work** as an **HTML5 canvas game** (a single,
self-contained `index.html` with all the JavaScript inline — no build step, no
framework, no image files; draw every sprite procedurally on a `<canvas>`).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's your name and the one-line title you want under it (e.g. "frontend engineer")?
2. Which 3–5 projects should the desk reveal — name, one-line description, tech stack, and link for each?
3. What's the short "about me" the bookshelf should tell, and what are your top skills for the resume poster?
4. What email should the mailbox open, and are there any profile links you want in it?

**Then build a complete, polished, responsive canvas game with:**

- A **pixel-art room at night** drawn in code on a `<canvas>` at a fixed low resolution
  (320 x 200), filling the window and scaled only by whole numbers with
  `image-rendering: pixelated`. If the room doesn't fit, the view follows the avatar.
- Real light: draw the room in daylight colours, then multiply a dark blue layer over it
  with stepped, dithered pools of light from a floor lamp, the monitor and the window.
- **No welcome screen.** The avatar walks in as the page opens and one line of text says
  how to move. It goes away after the first step.
- A movable avatar with a walk cycle in four directions and collision with the furniture.
  **Arrow keys or WASD** to walk, or tap the floor. On touch screens also show a
  direction pad and an "Open" button below the room, not on top of it.
- Four objects. Standing next to one shows a label above it; **press E, or tap the
  object** from anywhere, and the avatar walks over and opens it:
  - **Desk: Projects**, each with a description, its stack, and a link if I gave one.
  - **Bookshelf: About**, the short story in my voice.
  - **Framed poster: Resume**, work history and a plain list of skills. No skill bars.
  - **Mailbox: Contact**, my email and any profile links I gave you.
- One thing that is only for fun, such as a lamp that switches off and a sleeping cat.
- A slim top bar with my name, title and four buttons that open the same panels without
  walking.

**Design & content notes:**

- Warm lamplight against blue night, with panels in one pale colour. Jersey 15 for
  names and labels, Atkinson Hyperlegible for everything people read.
- Use realistic content based on my answers, never "lorem ipsum". Don't link to accounts
  or repositories I didn't give you.
- The panels are HTML `<dialog>` elements over the canvas, so text can be selected and
  links are real links.
- Keep it accessible: a descriptive `aria-label` on the canvas, real `<button>`s, visible
  focus, Escape to close, good contrast, and `prefers-reduced-motion` respected.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="portfolio"></script>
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

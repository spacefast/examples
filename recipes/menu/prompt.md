Build me a **one-page website for my neighborhood ramen shop** as plain HTML & CSS
with a touch of vanilla JavaScript (no build step, no framework — just an
`index.html`, a stylesheet, and a small script).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the shop's name and one-line vibe (e.g. "rich 18-hour tonkotsu, counter seating")?
2. What's your signature ramen plus 3–4 other menu items with prices?
3. What neighborhood/address are you in and what are your weekly hours?
4. Phone number, email and any reservation link?

**Then build a complete, polished, responsive one-pager with:**

- The **menu as a wall of hanging wooden strips**, the way a ramen counter posts it, as
  the first screen. Each strip hangs from a rail by one peg and reads down: the dish in
  large vertical Japanese (`writing-mode: vertical-rl`), then the English name, what is
  in the bowl, and the price at the foot. Vary the strip lengths a little. Ramen goes on
  the first rail, small plates beside rice and drinks on the second, toppings as short
  tags on the third. Mark vegan dishes in words. On a phone, hang the strips two across
  and let the house bowl take the full width.
- A one-line shop header above the first rail: the shop's seal, what it is known for,
  whether it is open now, the seat count, and links to the sections below.
- The **story of the broth**: who the chef is, how long it simmers, beside one large photo.
- **Four photos** cropped to the shape of the strips, each named after its dish. Tapping
  one opens it large in a `<dialog>` with Previous, Next, arrow keys and Esc.
- **Hours and location**: an hours table with today marked, the address, a Get directions
  button, the walk-in and large-party note, and an embedded map.
- A small footer.

**Design & content notes:**

- Pale hinoki wood (`#f0dfb9`), a sumi-black wall (`#1e1c1a`), and one red seal
  (`#b3261e`) used once. Shippori Mincho for the strips and headings, Zen Kaku Gothic New
  for reading. No rounded cards, gradient washes or labels above headings.
- Check the Japanese dish names with someone who reads them. The English name carries the
  meaning for screen readers.
- Use realistic content based on my answers, never "lorem ipsum". Don't name a real
  brewery or supplier, and only link social accounts I gave you.
- Use real photos of ramen, for example from Unsplash. Open each one before you use it,
  match it to the dish it is named after, and write `alt` text for what it shows.
- No build step: a single `index.html`, `styles.css` and a small `app.js`. The page must
  read fine without JavaScript. Work out "Open now" in the shop's own time zone.
- Keep it accessible (semantic HTML, keyboard support for the photo viewer, good contrast,
  respects reduced motion).

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="menu"></script>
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

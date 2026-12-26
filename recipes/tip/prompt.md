Build me a **fast bill-and-tip splitter** — a single-page calculator that takes a
restaurant bill, a tip percentage, and a number of people, and instantly shows a
clean per-person amount — as a self-contained static site (one `index.html` plus a
CSS and a JS file, no build step, no framework).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's your default tip percentage, and which presets should the buttons show (e.g. 15 / 18 / 20 / 25)?
2. What currency and locale should amounts use (e.g. USD `$`, EUR `€`)?
3. Should tip be calculated on the pre-tax or post-tax amount by default?
4. What's a typical party size to default to, and should it offer a "round up each person" option?

**Then build a complete, polished, responsive calculator with:**

- **A receipt that is the calculator.** One paper slip holds everything: subtotal,
  tax, tip, total, split and each. Numbers I can change are written on the slip
  in blue pen with a dotted line under them; everything worked out is printed in
  black. There is no separate form.
- **Tip**: an editable percentage with its amount beside it, four presets with a
  pen circle around the chosen one, and a choice between pre-tax tip (the
  default) and post-tax tip.
- **Split**: the number of people, typed or stepped with − and +, from 1 to 20.
- **Round each share up to the next dollar** and show how much that adds.
- **Each** in very large type at the bottom, and under it the bottom edge of the
  slip cut into one tear-off tab per person with that person's share.
- **Copy split** puts a text summary on the clipboard, or shows the text to copy
  by hand if the browser refuses. Hide that text after any edit.
- **Clear bill** empties the slip and puts the cursor on the subtotal.
- Show the actual tip percentage, amount it applies to and result on a drawn plate.

**Design & content notes:**

- The page is a table seen from above: red gingham cloth, a white plate with a
  blue rim, a fork, and the slip on top. Draw them with CSS and SVG, no photos.
  Use a local monospace font on the slip and system fonts on the plate.
- On phones the slip fills the width and the plate comes below it.
- Read a decimal comma too: "10,50" is ten fifty, and "1,050" is still one
  thousand fifty. Flag negative and malformed inputs and disable copying
  until they are corrected.
- Do the sums in cents, and round half a cent up. When they don't divide evenly,
  show the count and amount for each group on the receipt and in the copied text.
- Tapping a number selects it, so typing replaces it. Work everything out again on
  every change, and format money with `Intl.NumberFormat`.
- Seed it with a believable sample bill, never "lorem ipsum".
- All the math runs in the browser: no backend, no account.
- Keep it accessible: real labels, radio buttons for the tip base, keyboard use,
  results as text and not only on the tabs, visible focus and AA contrast.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="tip"></script>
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

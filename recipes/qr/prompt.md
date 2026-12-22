Build me a **mobile-first post-scan landing page that a printed QR code points
to** — the screen someone sees right after they scan the code on my packaging,
poster, or table tent — as a **plain HTML & CSS** site with a little vanilla
JavaScript (a single `index.html` plus a CSS and JS file, no build step).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What does the QR live on — packaging, a poster, a table tent, a sticker, a
   business card? And what's the one line of "scan to…" framing it should open with?
2. What's the single action you most want the visitor to take (reorder, book a
   table, claim a discount, follow, sign up, leave a review)?
3. What's the brand name, what's the one product or promo to feature (with a price
   or offer), and what accent color should we use?
4. (Optional) What should the back panel say (how to use it, your story, hours,
   location), plus your address and contact?

**Then build a complete, polished, responsive site with:**

- **The page as the package they just scanned.** Its front fills the first phone screen:
  the closure or fold at the top, the brand printed large, the product label, and the
  weight or freshness stamp at the foot. Draw it with CSS and inline SVG, not a photo of
  someone else's product.
- The **one action printed on the label**: a single full-width button with the offer and
  the price after it. Put any choice the action needs (size, grind, table) right above it,
  add it to the link, and preselect the usual one. Show the promo code beside a "Copy
  code" button that confirms on the button itself.
- The product's real details as the package would print them: origin, process, notes.
- **The back panel below**: a how-to-use table, where to find us, contact, and a short line
  about who made it.
- A **QR code the page draws itself**, pointing at its own live URL, with the address and
  a "Copy link" button. Generate it client-side. Don't paste in a static image.

**Design & content notes:**

- Mobile-first: made for a phone held in one hand, with the main button reachable without
  scrolling. On a desktop, stand the front and back side by side.
- For a coffee bag: kraft paper (`#c99f6c`), black print (`#151210`), and **one colour per
  product** set in a single CSS variable that colours the label and the page around the
  bag. Zilla Slab for print, Overpass for small text. No rounded cards, icon tiles or
  chips.
- Use realistic content based on my answers, never "lorem ipsum". Invent believable
  details, addresses and hours if I leave gaps, and use example.com for links I haven't
  given you.
- No build step: a single `index.html` with a linked CSS and JS file. Render the QR with a
  small library such as `qrcode-generator` from a CDN, point it at `window.location` with
  a sensible fallback for local previews, and say what to do if the library doesn't load.
- Keep it accessible (semantic HTML, labelled controls, visible focus, keyboard support,
  strong contrast, targets at least 44px tall).

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="qr"></script>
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

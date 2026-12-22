Build me a **single-page website for my barbershop** as a plain HTML & CSS site (no
build step, no framework — just `index.html`, `styles.css`, and a little `script.js`).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the shop name and style (e.g. "old-school straight-razor, modern fades")?
2. What services and prices do you offer?
3. Who are your barbers and what's each one known for?
4. What's your address, hours, and online booking link (or phone)?

**Then build a complete, polished, responsive one-pager with:**

- A full-bleed hero with a shop-interior photo, the name big, a short tagline, and a
  prominent "Book a chair" button.
- A "Services & prices" section as a clean grid (cut, skin fade, beard trim,
  hot-towel straight-razor shave, full service, buzz, kids', senior), each with a
  price and a one-line description. Highlight one as the house favorite.
- A "Meet the barbers" section with a photo, name, chair number, specialty chips, and
  a short bio for each barber.
- A gallery of cuts and shop atmosphere (a tidy masonry-style grid).
- A "Hours & location" block: the week's hours with **today highlighted** and a live
  "Open now / Closed" status computed in JS, a walk-in policy note, address, phone,
  and transit directions.
- A booking form (name, phone, service, barber, preferred time) that validates and
  saves the request, then shows a personalized "We've got your request" state.
- A footer with phone, directions, booking link, and socials.

**Design & content notes:**

- Masculine, classic-meets-modern barbershop mood: near-black charcoal background,
  warm cream paper, one brass/amber accent. Condensed uppercase display type
  (Oswald) for headings, clean sans (Inter) for body. Subtle hover lifts, no slop.
- Use realistic content based on my answers — never "lorem ipsum". Invent believable
  barber names, bios, prices, and a couple of real-sounding reviews.
- Use real images. Pull free photos that fit, e.g. grayscale shots from
  `https://picsum.photos/seed/ironclad-barbershop-1/1200/800?grayscale` (vary the
  seed per image) or fitting Unsplash photos of a barbershop interior, a fade
  in progress, a hot-towel shave, and a classic barber pole — all with descriptive
  `alt` text.
- Keep it accessible (semantic HTML, labelled form fields, good contrast, keyboard
  support, a skip link) and mobile-first with a working hamburger menu.

**Save every booking request for real**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define a private table that only
  editors can read, and a public mutation that validates the fields, limits repeat
  calls and saves one row per submission ID.
- Post the form to `/wp-json/spacepress/v1/actions/<mutation>`. Show success only
  after a 200. On an error, keep what the visitor typed and say what went wrong.
- Give me an editor-only `/inbox` page and a CSV download.
- Don't promise an email unless you have set up sending. [The private inbox
  guide](https://spacefast.com/docs/guides/request-inbox) has working code.
- Test it with `npx --yes spacefast@0.19.0 dev`: submit once signed out, find the row
  in `/inbox` as an editor, and check that a signed-out visitor can't open `/inbox`.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="barber"></script>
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

Build me a **single-page website for my barbershop** as a plain HTML & CSS site (no
build step, no framework — just `index.html`, `styles.css`, and a little `script.js`).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the shop name and style (e.g. "old-school straight-razor, modern fades")?
2. What services and prices do you offer?
3. Who are your barbers and what's each one known for?
4. What's your address, hours, and online booking link (or phone)?

**Then build a complete, polished, responsive one-pager with:**

- A **painted price board** as the first screen: every service on its own row with its
  name, a one-line description, the time it takes, and the price at sign size. The
  whole list fits a laptop screen. Beside it: one line on what the shop does, the
  address, a "Book a chair" button, and what you accept as payment.
- One **barber pole** the height of the board. It turns while the shop is open and
  stands still when it is closed. Next to it, write the status in words, such as
  "Open until 7 PM" or "Closed, opens tomorrow at 9 AM". Compute it in the shop's
  own time zone, not the visitor's.
- A booking form (service, barber, name, phone, preferred time). Tapping a price fills
  in that service and repeats its price at poster size beside the form. "Book Marcus"
  fills in the barber. Show errors under the field they belong to, then a
  personalized "Chair request saved" state.
- The barbers: name, chair number, specialty and a short bio, each beside a close-up of
  the kind of work they do.
- Three shop photos, edge to edge.
- Hours as a table with **today highlighted**, the address, phone, a text link, transit
  directions and the walk-in policy.

**Design & content notes:**

- It should look like the shop's own signwriting. Oxblood board (`#5b1418`), bone wall
  (`#ece7dc`), and mirror blue (`#bdd3da`) behind the booking form. Use the red, blue
  and bone stripe once, on the pole.
- Alfa Slab One for names and prices, with a hard offset shade on the prices only.
  Libre Franklin for everything else. Square corners, no card boxes and no labels
  above headings.
- Use realistic content based on my answers, never "lorem ipsum". Don't invent reviews
  or ratings.
- Use real photos of barbershops, clippers, razors and haircuts, for example from
  Unsplash. Open each one before you use it and write `alt` text for what it shows.
  Don't present a stock portrait as one of my barbers.
- Keep it accessible: semantic HTML, labelled fields, visible focus, 44 px targets, a
  skip link, and a still pole for people who prefer reduced motion.

**Save every booking request for real**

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

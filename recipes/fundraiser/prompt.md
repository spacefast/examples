Build me a **one-page fundraising campaign site for a local cause** as a vanilla-JS app
(a single `index.html` plus a small CSS and JS file — no framework, no build step).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the cause and who does it help? (Give me a name, a one-line summary, and a few sentences of story.)
2. What's the goal amount and how much is raised so far — and when does the campaign end?
3. What payment link should the "Donate" button use (Stripe / PayPal / GoFundMe / etc.)? If you don't have one yet, collect pledges and follow up by email.
4. List a handful of real donors (name + amount, optional short note) to seed the donor wall, and a 4–6 line budget breakdown of where the money goes.

**Then build a complete, responsive site where the thing being funded is the progress bar:**

- Under the headline, draw the **project itself** edge to edge in SVG. For a mural, draw
  the real wall as blocks, each worth a fixed amount, such as $50. Show the artist's
  sketch in thin grey lines and the finished paint through every pledged block. On load
  the paint fills to the current total, with the crew's lift at the painted edge. If my
  cause isn't a mural, pick the drawing that fits it: a boat plank by plank, a library
  shelf by shelf. On a phone, let the wall scroll sideways and open at the painted edge.
- Directly below it, the **amount pledged**, the goal, the days left and a "Make a pledge"
  button. Work all of them out in the script. If my campaign has no fixed end date, use a
  yearly local date and compute the next one, so the page never shows an expired deadline.
  When the goal is reached, change the headline to say it is funded.
- Selecting a painted block shows who pledged it. Selecting a supporter in the list
  lights up that person's blocks.
- **Ways to pledge**: a row of paint chips, one colour per suggested amount, with what it
  buys. Each opens the pledge form with that amount chosen.
- A **pledge form** in a dialog: a preset or custom amount, how many blocks it paints, name,
  optional note, email and an anonymous option. Without a payment link, call it a pledge
  and say no payment is taken. Save each pledge privately. It joins the total and the wall
  once an organizer approves it.
- The **story** in a few plain paragraphs with one quote, beside **where the money goes**:
  a table with a bar per line that adds up to the goal.
- The **supporters** as a list with name, note and amount, newest first, followed by a line
  for earlier pledges so the list adds up to the total.
- **Share**: a "copy link" button that copies and confirms, plus email, Facebook and X links.
- A footer with the organization's name, a contact email and the nonprofit details.

**Design and content notes:**

- House paint on white brick: barn red, river blue, harvest gold and leaf green, with dark
  asphalt behind the totals. One family, Gabarito, very heavy for headlines. Square
  corners. No cards, no labels above headings, no stock photos.
- Use realistic content based on my answers, never "lorem ipsum". Invent believable names,
  notes and budget lines if I leave gaps.
- No build step: `index.html`, a stylesheet, a script for the drawing and a script for the
  page. Keep the goal, base amount, block value and seed pledges in one place. If I give
  you a payment link, send donors there. Never imply that a card was charged.
- Label the form fields, announce changes, support the keyboard and Esc in the dialog, keep
  AA contrast, and skip the painting animation under `prefers-reduced-motion`.

**Save every pledge for real**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define a private table that only
  editors can read, and a public mutation that validates the fields, limits repeat
  calls and saves one row per submission ID. Entries are hidden by default. Give editors a **Show** button and a public query that returns only approved entries, without email addresses.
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
<script src="https://spacefast.com/badge.js" data-example="fundraiser"></script>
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

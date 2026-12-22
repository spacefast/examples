Build me a **personalized, one-page sales proposal site** — a "prepared for {client}"
page with scope, timeline, pricing tiers, and a working accept/sign button — as an
**Astro site** (a real, minimal Astro project I can build with `bun run build`).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's your service and the client name? (e.g. "a brand & website refresh, for Acme Co.")
2. What are the pricing tiers/options, with prices? (give me 2–3, and which one is recommended)
3. What are the scope bullets and the timeline (phases and rough weeks)?
4. Who's it from and what are the dates? (your studio name, the contact you're sending to, proposal date, and a "valid until" date)

**Then build a complete, polished, responsive site with:**

- **Headed paper**: the studio name, proposal number, date and valid-until date, and a
  "Print or save PDF" button.
- The project title set large beside a short **letter** in the studio's voice, signed by
  a named person.
- **The options side by side**, 2 or 3 of them, as one radio group: name, price set large,
  what the fee covers and what is not included. Mark one "Recommended". Choosing an
  option draws a **red pen circle around its price** and updates the agreement.
- A **scope of work** list by workstream with fixed-scope deliverables.
- A **schedule drawn as a chart**: one bar per phase across the project's weeks, with a
  short description and the gate that ends the phase.
- A few **questions** with answers.
- An **agreement** that reads as a sentence: the client accepts the chosen option for the
  chosen total, then the payments worked out in dollars, then the terms. Beside it, full
  name, work email, **one signature line** where the typed name appears in italics and
  must match the full name, and a checkbox for the terms.
- Once the acceptance is saved, replace the form with the signature, a red "Accepted"
  stamp with the date, a summary and the reference number. Keep it after a refresh, with the price, payments
  and dates it was signed with, even if I edit the proposal later. If the response is lost,
  ask the server whether that signature arrived before showing the form again, sending
  again or saying it expired. Share that pending signature between tabs, one at a time,
  and keep its ID until it is confirmed, even if the client changes their answers.
  Save the letter's dates with the signature, and hide the form until the script is ready.
- After the valid-until date, replace the form with who to contact for an updated proposal.

**Design & content notes:**

- White paper and navy ink `#14264a`. Red `#c4261d` is only for the pen, the stamp and
  errors. Libre Caslon Text for the title, prices and signature, Libre Franklin for the
  rest. No photos, cards, shadows or dark sections.
- Give it a print stylesheet for A4. No phase or option may split across two pages, and
  the agreement starts on its own page.
- Use realistic content based on my answers, never "lorem ipsum". Invent believable
  scope, milestones and terms if I leave gaps, but no results or client quotes.
- Keep the words in a single `src/data/proposal.ts`, and the prices in `sp/tiers.ts`,
  imported by both the page and the server.
- It's a real Astro project: `bun install && bun run build` must produce a `dist/`.
  No SSR and no adapters. A small script handles the options and signing,
  and the server decides the price from the selected option. If the page showed a
  different price, refuse the signature and ask the client to reload.
- Mark the page `noindex` (a proposal isn't for search engines), and pair it with
  Spacefast's space password so only your client can open it.
- Keep it accessible (semantic HTML, labelled form fields, keyboard support, good
  contrast, and `prefers-reduced-motion` respected).

**Save every signed proposal for real**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define a private table that only
  editors can read, and a public mutation that validates the fields, limits repeat
  calls and saves one row per submission ID.
- Post the form to `/wp-json/spacepress/v1/actions/<mutation>`. Show success only
  after a 200. On an error, keep what the visitor typed and say what went wrong.
- Give me an editor-only `/inbox` page and a CSV download.
- Don't promise an email unless you have set up sending. [The private inbox
  guide](https://spacefast.com/docs/guides/request-inbox) has working code.
- Build it, then test it with `npx --yes spacefast@0.19.0 dev --dir dist`. The project's
  own dev server doesn't serve `/inbox`. Open `/index.html`, because this
  version shows a WordPress page at `/` locally. The published Space serves the
  homepage at `/`. Submit once signed out, find the row
  in `/inbox` as an editor, and check that a signed-out visitor can't open `/inbox`.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="proposal"></script>
```

**Publish the finished site to Spacefast**

Build the pages into `./dist/public`, then copy `sp/` and `spacefast.config.ts` into `./dist`.
Publish `./dist`, so the pages and the form's server code go live together.
Check the files for private data and leave out credentials and local state.

```sh
npx --yes spacefast@0.19.0 check ./dist
npx --yes spacefast@0.19.0 publish ./dist --wait
```

Give me the published URL. If I'm not signed in, the CLI starts a temporary
account. Its Spaces are private and expire, so tell me to run
`npx --yes spacefast@0.19.0 open --dashboard` and add my email before I share
the link. Keep `.spacefast/` out of Git.

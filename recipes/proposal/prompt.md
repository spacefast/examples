Build me a **personalized, one-page sales proposal site** — a "prepared for {client}"
page with scope, timeline, pricing tiers, and a working accept/sign button — as an
**Astro site** (a real, minimal Astro project I can build with `bun run build`).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's your service and the client name? (e.g. "a brand & website refresh, for Acme Co.")
2. What are the pricing tiers/options, with prices? (give me 2–3, and which one is recommended)
3. What are the scope bullets and the timeline (phases and rough weeks)?
4. Who's it from and what are the dates? (your studio name, the contact you're sending to, proposal date, and a "valid until" date)

**Then build a complete, polished, responsive site with:**

- A **cover** that reads "Prepared for {client}", with the project title, who it's
  prepared by and for, the date and proposal number, and three headline outcome
  stat cards.
- A short **intro letter** in the studio's voice, signed by a named person.
- A **scope of work** section: a grid of workstream cards, each with a one-line
  summary and a checklist of concrete, fixed-scope deliverables.
- A **timeline**: a vertical, gated timeline of phases — each with a week range, a
  short blurb, and the milestone that ends the phase.
- **Pricing tiers**: 2–3 selectable cards with price, cadence, feature checklist,
  and a "Recommended" badge on the middle one. Clicking a tier selects it and
  updates the accept form below.
- An **accept & sign** section: an agreement summary that reflects the selected
  tier (tier name, total, and a 40% deposit line that recomputes), and a sign form
  with full name, work email, a typed e-signature that must match the name, and an
  "I agree to the terms" checkbox. On submit it validates, shows a success state
  ("Thank you, {first name} — accepted!") with a signed receipt and reference
  number, and remembers the saved acceptance after a refresh.
- A short **FAQ** and a **footer** with studio contact details.

**Design & content notes:**

- Premium, paper-light "studio proposal" mood: a warm off-white page, deep navy
  ink, and one confident amber accent. A characterful serif display face (e.g.
  **Fraunces**) for headings, a clean sans (**Inter**) for body, and a mono
  (**IBM Plex Mono**) for every figure and reference number.
- A dark navy cover and a dark navy accept/sign section bookend the light reading
  sections, with a subtle reading-progress bar at the top.
- Use realistic content based on my answers — never "lorem ipsum". Invent
  believable scope bullets, milestones, and terms if I leave gaps.
- Use real images. Pull free photos that fit, e.g.
  `https://picsum.photos/seed/proposal-1/1200/800` (vary the seed) or Pexels,
  and add descriptive `alt` text. Use a calm, professional handshake/office photo
  behind the cover, dimmed for contrast.
- Keep all the content in a single `src/data/proposal.ts` so swapping clients,
  scope, and pricing is a one-file edit; the markup reads from it.
- It's a real Astro project: `bun install && bun run build` must produce a `dist/`.
  No SSR and no adapters. A small script handles tier selection and signing,
  and the server decides the price from the selected tier.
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
- Test it with `npx --yes spacefast@0.19.0 dev`: submit once signed out, find the row
  in `/inbox` as an editor, and check that a signed-out visitor can't open `/inbox`.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="proposal"></script>
```

**Publish the finished site to Spacefast**

Build the pages into `./dist` and copy `sp/` and `spacefast.config.ts` beside them.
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

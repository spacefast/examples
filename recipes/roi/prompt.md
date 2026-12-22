Build me a **B2B ROI / savings calculator** where a visitor changes the numbers inside one
sentence and sees what my product would save them, with a lead form at the end, as a
**vanilla-JS app** (a single `index.html` plus a small CSS and JS file, no framework and no
build step).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What does your product save customers — time, money, or both — and what's the product called?
2. What are the 2–3 input variables a visitor types in, and the formula that turns them into savings? (e.g. "monthly support spend, team size, and ticket volume → we auto-resolve 42% of tickets at the current cost-per-ticket, minus a $49/agent fee")
3. What's the lead-capture CTA at the end — what do they get for handing over an email (a PDF report, a demo, a custom quote)?
4. What's your brand color, and which assumptions in the formula should visitors see?

**Then build a complete, polished, responsive site with:**

- The **calculator as the first screen**. The left side is one large sentence with the inputs
  inside it: "With [8] agents, [$32,000]/month in support spend, and [4,200] tickets/month,
  Beacon saves an estimated". The right side is a solid field of my brand color, running to the
  edge of the window, where the sentence ends in the answer: the yearly saving, as large as it
  fits, "a year after its $392/month subscription."
- A labelled slider for each input under the sentence, kept in step with it, the assumptions,
  and a "Reset to defaults" button.
- In the same colored field: net savings a month, hours reclaimed, payback and return.
- An honest second state: when the fee is higher than the saving, the field says by how much in
  a sentence. The sum, chart, form and confirmation show the same negative number, never a zero.
- **How the estimate works**: three short steps, beside the whole calculation written out as a
  sum, line by line, with the visitor's own numbers.
- Two small charts with no library: monthly cost today and with the product, and the saving
  building up over 12 months.
- A **lead form** (name, work email, company) that validates inline, sends the estimate with
  it, and confirms with the number that was saved. "Run another scenario" resets it.
- A one-line footer.

**Design & content notes:**

- White page, black type, one typeface (Onest). The colored field is the only strong color and
  it only ever holds the answer. No hero photo, cards, gradients, logos or testimonials.
- Make the inputs in the sentence look editable: underlined, sized to their value, with
  thousands separators. Clamp them to sane ranges when the visitor leaves the field.
- Animate the answer briefly when it changes, and skip that with reduced motion. Announce the
  result once the visitor pauses, not on every keystroke.
- Format money with `Intl.NumberFormat`. Every number on the page must come from the same
  function.
- Don't invent customers, quotes or results. Call the output an estimate.
- Keep it accessible: a label for every input and slider, visible focus, AA contrast on the
  colored field, 44 px targets, and a layout that works at 320 px.

**Save every report request for real**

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
<script src="https://spacefast.com/badge.js" data-example="roi"></script>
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

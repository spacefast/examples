Build me an **interactive end-of-year revenue review for my SaaS company** — a single-page
board paper with KPIs, an ARR bridge, retention cohorts, churn, and a next-year
forecast — as a **Vite + React app**.

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's your company name and what does the product do?
2. What's your current ARR (or MRR) and net revenue retention, roughly?
3. What plan tiers and customer segments do you sell to?
4. What fiscal period should this cover (e.g. calendar 2025, FY ending June)?

**Then build a complete, polished, responsive board paper with:**

- A plain masthead: company, title, "Board materials, confidential", who prepared
  it and the review date. No photos.
- The **ARR bridge as the first screen**. Draw it as a ledger: six rows for
  Starting ARR, New, Expansion, Contraction, Churned and Ending ARR, with the bar
  drawn inside the row and the amount at the end of it at large size. A thin line
  carries the running total from each row to the next. Under it, print gross
  gains, losses, net change and gross retention.
- A **quarter scrubber** on the bridge: full year, Q1, Q2, Q3, Q4. It works by
  click, arrow keys and dragging. Keep the ARR axis fixed, so choosing a quarter
  moves the bridge to where that quarter happened. Mark the cut axis on the
  balance bars. The same choice dims the other months further down.
- An **executive summary**: one sentence, then a table of ARR, net revenue
  retention, account churn, blended ACV and CAC payback with the change and a note.
- **Monthly MRR movement**: a stacked column per month (new and expansion up,
  contraction and churned down) standing on its own table, one column per month,
  with a net new line that can be switched off.
- A **cohort retention** table: signup months down, months since signup across,
  tinted green above 100 and red below.
- The **revenue mix** as one divided bar with a table under it, switching between
  plan tier and customer segment.
- **Churn**: ranked reasons that sum to 100%, then accounts at risk with segment,
  ARR, health score, renewal date and reason.
- A **forecast** with base, bull and bear on one shared axis. The chosen case is
  heavy, the others thin, with quarterly figures and assumptions below. Work each
  ending ARR out from its assumptions: this year's ending ARR × net retention, plus
  this year's new ARR × (1 + growth).

**Design & content notes:**

- It should read like a printed board paper: white page, navy type and balances,
  ledger green only for gains, ledger red only for losses. Red Hat Display for
  headings and totals, Red Hat Text for everything else, tabular figures.
- Side headings with dense ruled tables beside them. No cards, gradients or icons.
- The numbers have to agree. Each quarter starts where the last one ended, the
  four quarters sum to the year, and the months sum to the quarters. Derive net
  and gross retention from them. Add checks that warn in development when a
  number stops adding up.
- Use realistic content based on my answers, never "lorem ipsum". Invent account
  names and don't use real companies.
- Build the charts with table cells, CSS and a little inline SVG, and keep the
  dependencies to React. Use `base: "./"` in the Vite config so it works from any
  path, and add `<meta name="robots" content="noindex">` since it's internal.
- Keep it accessible: semantic tables, labelled controls, keyboard use, AA
  contrast, signs as well as colors, and no moving bars with
  `prefers-reduced-motion`. It should also print.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="revenue-review"></script>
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

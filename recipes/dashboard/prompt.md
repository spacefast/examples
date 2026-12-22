Build me a **single-screen growth dashboard for my online store** — the kind a small
team pins to the office TV and glances at all day — as a self-contained static site
(one `index.html` plus a CSS and a JS file, no build step, no framework).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the brand name and what do you sell?
2. Which 4–6 metrics matter most to your team day to day?
3. What's your monthly revenue target?
4. What's your brand's primary accent color?

**Then build a complete, polished, responsive dashboard with:**

- A first screen that is one number. The chosen metric is set as wide as the
  screen allows, with its name, its change against yesterday, and its last 30
  days standing behind the digits as a pale chart that touches both edges.
- A thin header with the brand, the date and time, and "Last updated". It says
  "Reconnecting" when the browser is offline, and turns to the alert color when
  the data is more than a minute old.
- A strip of five buttons under the number: revenue today, revenue this month
  against the goal, orders, average order and conversion rate, each with its
  value and change. Pressing one puts it on the wall and saves the choice in the
  URL (`?metric=orders`), so each TV can show a different one.
- Daily totals as bars with a 7-day average line. Ratios as an area. The month
  as a running total climbing toward a dotted goal line. Pointing at the chart
  shows the day and value.
- Below the first screen, for anyone who walks up to it:
  - traffic by source as one full-width divided bar, with sessions and share
  - a table of five products with units and revenue
  - a table of marketing channels with spend, revenue and return on ad spend
  - the email list: total, new today, and signups per day for 14 days
- A refresh every 8 seconds that adds a few orders. The digits count to the new
  value and every total still agrees with the others. The screen stays on overnight, so
  at midnight the figures and charts start the new day with the clock.

**Design & content notes:**

- White page, one deep brand color for figures and charts, paler tints of the
  same color for history. Keep the alert color for things that got worse:
  a drop against yesterday, a channel returning less than 2x, a stale feed.
- Barlow Condensed for figures and headings, Barlow for words. Tabular figures.
- No cards, sparklines, icons or photos. Use ruled tables and space.
- On phones the number still fills the width and the strip becomes a list.
- Build the charts with inline SVG, no charting library.
- Use realistic content based on my answers, never "lorem ipsum". Invent
  believable product and channel names and a month of history with weekend dips
  and a couple of campaign spikes.
- Drive everything from a small data model at the top of the JS file, so it is
  easy to swap in a real analytics or commerce API later.
- Keep it accessible: semantic HTML, a skip link, labelled regions, AA contrast,
  buttons that say which metric is showing, and no counting animation when
  `prefers-reduced-motion` is set.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="dashboard"></script>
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

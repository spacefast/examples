Build me a **product changelog** — a calm, dated "what's new" page in the Linear /
Stripe / Clerk style, with New / Improved / Fixed badges, tag filtering, and an RSS
feed — as a self-contained static site (one `index.html` plus a CSS and a JS file
and a `feed.xml`, no build step, no framework).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the product name and a one-line description of what it does?
2. Give me 3–4 recent release notes — version, date, category (New / Improved / Fixed), and what changed.
3. What's your brand accent color?
4. Where should "subscribe to updates" point — an email signup URL, or just the RSS feed?

**Then build a complete, polished, responsive changelog with:**

- A **header**: product name, a one-line description, and Subscribe actions (an email
  prompt and an RSS link), with a sticky top bar.
- A **filter bar** that toggles the timeline by **New / Improved / Fixed** (plus
  "All"), highlights the active filter, and shows a live "showing X of Y" count.
- A **release timeline**, newest first: each entry has its date, a relative "x days
  ago" stamp, the version number, a colored category badge, a title, a short
  description (bullets are good), and — for the bigger releases — an inline
  screenshot or UI mockup.
- **Per-entry permalink anchors**: each release has an `id`, and a link icon that
  copies a deep link to the clipboard and shows a small "copied" toast.
- A **footer subscribe block**: an email field that shows a friendly "you're on the
  list" success state once the address is saved, plus a prominent RSS link.
- A valid **`feed.xml`** (RSS 2.0) that mirrors the same entries, linked from the
  page `<head>` so feed readers discover it.

**Design & content notes:**

- Calm and restrained, like a well-run SaaS changelog: a near-white (or warm paper)
  background, a single confident accent color, a refined serif for headings and a
  clean sans for body, generous whitespace, and a subtle two-column timeline (date on
  the left, content on the right). Include a tasteful light/dark toggle that remembers
  the choice.
- Three quiet badge colors — a green for **New**, a blue for **Improved**, an amber
  for **Fixed** — used as small pills, never loud.
- Use realistic content based on my answers — never "lorem ipsum". Write believable
  release copy with real version numbers and dates; invent a couple more plausible
  past releases so the timeline looks lived-in.
- Use real images. For the per-release screenshots, prefer clean inline-SVG UI mockups
  of the product (they read as real product shots and stay crisp); for any photos, pull
  free images that fit, e.g. from Unsplash
  (`https://images.unsplash.com/...`) or `https://picsum.photos/seed/product-changelog-1/1200/800`,
  with descriptive `alt` text.
- Persist the active filter to the URL (`?filter=new`) and `localStorage` so a shared
  link opens pre-filtered. Compute the "x days ago" stamps in JS from each entry's
  `datetime`. Filtering runs in the browser with no account.
- Keep it accessible: semantic `<article>` entries, real `<label>`s, the filter as a
  labelled button group with `aria-pressed`, keyboard-operable controls, visible focus,
  and good contrast in both themes.

**Save every subscriber for real**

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
<script src="https://spacefast.com/badge.js" data-example="changelog"></script>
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

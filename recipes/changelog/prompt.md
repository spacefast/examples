Build me a **product changelog** with a timeline ruler, New / Improved / Fixed filters and an
RSS feed, as a self-contained static site (one `index.html` plus a CSS and a JS file and a
`feed.xml`, no build step, no framework).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the product name and a one-line description of what it does?
2. Give me 3–4 recent release notes — version, date, category (New / Improved / Fixed), and what changed.
3. What color should mark something new? Everything else stays in ink.
4. Where should "subscribe to updates" point — an email signup URL, or just the RSS feed?

**Then build a complete, polished, responsive changelog with:**

- A short header with the product name, RSS, Subscribe and a light/dark switch, then a large
  "What's new" headline and one sentence.
- A **ruler** that stays at the top while you read: a real time scale covering the months of my
  releases, with a day tick for every day and one mark per release at its true date, so busy
  and quiet stretches show. Mark height follows the version: major, minor, patch. Hover or
  focus names the release, a click goes to it, and the one being read is marked. On a phone the
  ruler scrolls sideways and keeps up with the page.
- **Filters** on the ruler for All, New, Improved and Fixed. They hide releases and fade their
  marks, show "3 of 7 releases shown", and are kept in the URL (`?filter=new`) and remembered.
- **Releases**, newest first: date, "x days ago" and version on the left, then the category, a
  large title, a short description and bullets. Give the bigger ones a full-width picture of
  the feature.
- **Permalinks**: each release has an `id`, and its version copies a deep link and confirms it.
- A **subscribe** form that confirms once the address is saved, and an RSS link.
- A valid **`feed.xml`** (RSS 2.0) with the same entries, linked from the page `<head>`.

**Design & content notes:**

- One typeface, Hanken Grotesk, on white. **Grass green means New and is used for nothing
  else**; Improved and Fixed are ink. No badges, pills, cards or icons.
- Draw the ruler's marks from the release entries in the HTML so the two can't disagree.
- Build the feature pictures in HTML and CSS, not as scaled images, so their text stays
  readable on a phone. Give each a description for screen readers.
- Use realistic content based on my answers, with real version numbers and dates. Invent a few
  plausible earlier releases so the ruler has a rhythm. Don't invent performance numbers.
- Keep it accessible: semantic `<article>` entries, the filter as a labelled group with
  `aria-pressed`, keyboard-operable marks, visible focus, AA contrast in both themes, and a
  layout that works at 320 px.

**Save every subscriber for real**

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

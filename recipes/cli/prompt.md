Build me a **landing page for an open-source developer tool** — a CLI with a one-line
install command and a diff that replays what the tool does — as a small static
**Astro site** (no SSR, no adapters — just `astro build`).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the project name and the one-line description of what it does?
2. What's the install command and which ecosystem/language is it for (npm, pip, brew, cargo)?
3. What are the 3–4 key selling points (speed, type-safety, zero-config)?
4. What's the GitHub repo URL and do you have a Discord/community link?

**Then build a complete, polished, responsive site with:**

- A slim sticky **nav**: logo, version, section links, Docs, GitHub, and an install link.
- A **headline** that says what the tool does, beside a short blurb, a
  **copy-to-clipboard install command** whose button changes to "Copied", and one
  sentence naming the databases or platforms it supports.
- The **replay**, directly under the headline and as wide as the page: a split diff
  showing one real run of the tool. My input file is on the left, the file the tool
  writes is on the right. It plays in three steps (read the database, compare the
  schema, write the migration), and lines wipe in from the gutter with line numbers and
  + or − marks. Controls: "Replay migration", which becomes "Pause" while it runs,
  "Next step" and "Reset". The status line names the current step, then the result.
- A **quick start**: the four commands in order at a readable size, each with one
  sentence saying what it does.
- **What it does**: a two-column definition list, name on the left and one plain
  sentence on the right.
- **Documentation** and **Open source**: plain link lists for docs pages, GitHub,
  Discord and contributing.
- A one-line **footer** with the license and a few links.

**Design & content notes:**

- Make it look like a code review, not a dark terminal: paper white, black ink, and diff
  green and diff red with their pale fills. Red and green only ever mean removed and
  added. The main button may use the green.
- Type: Martian Mono at its narrow width for the headline, headings and code, Albert Sans
  for sentences. No cards, icons, gradients or small labels above headings.
- Highlight the code at build time with Astro's `<Code>` and a custom theme in ink only,
  so syntax colours don't fight the diff. Put the finished diff in the HTML and let the
  script hide and reveal lines. Without JavaScript the page shows the end state.
- Reserve space for hidden lines so nothing jumps. With reduced motion, show the finished
  diff and let "Next step" move through it.
- Use realistic content based on my answers. The input and the generated file must agree
  with each other line for line. Don't invent star counts, benchmarks, customers or quotes.
- Make the copy button really write to the clipboard, with a fallback for browsers
  without the async clipboard API.
- Keep all the content, including the diff lines, in one `src/data/site.ts`, and split the
  page into small Astro components.
- Keep it accessible: semantic HTML, a skip link, labelled controls, keyboard scrolling in
  the code panes, visible focus and AA contrast. It must work at 320 px wide.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="cli"></script>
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

Build me a **one-page resume (CV) that prints exactly as it looks on screen**, as a
**plain HTML & CSS** site: one `index.html` plus a small CSS and JS file, no framework
and no build step, so it opens straight in a browser.

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's your name and current role/title?
2. What are your 3–4 most recent roles? (employer, dates, and a line on what you did)
3. What key skills should I highlight, and do you print on A4 or US Letter?
4. Where should people reach you — email, location, and any links (site, LinkedIn)?

**Then build a complete, polished, responsive site with:**

- **A real sheet of paper.** On wide screens show a white A4 page (210 x 297 mm, or US
  Letter if I ask) on a solid ink-blue background with crop marks. Lay it out in
  millimetres and points, and use the *same* CSS rules for the screen sheet and for
  `@media print`, with `@page { margin: 0 }`, so the two always match.
- A slim bar above the sheet with an email link and a "Print / Save PDF" button that
  calls `window.print()`. Neither the bar, the background nor the badge prints.
- My name set large, role, a one-line summary, and contact details as real links.
- A two-column grid: section names and dates hang in a narrow left column, and all the
  text shares one left edge.
- **Profile**, **Experience** (title, employer, dates, a one-line summary and 2-3 bullets
  that lead with outcomes and numbers), **Selected work** with links if I gave you any,
  **Skills** as plain text, **Education**, and a short **Other** section with languages.
- On phones, drop the sheet and set the same content as one comfortable column.

**Design & content notes:**

- White, black and one ink blue `#1d3bb8`. Crimson Pro for my name, titles and the
  profile, Cabin for the rest. No skill bars, tags, icons, cards or stock photos.
- It must fit one page. Print it to PDF and check that there is exactly one page and
  nothing is cut off at the bottom.
- Use realistic content based on my answers, never "lorem ipsum". If you fill gaps with
  invented employers or schools, make sure they aren't real organisations.
- Keep it accessible (semantic HTML, a skip link, good contrast, visible focus styles,
  keyboard support).

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="resume"></script>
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

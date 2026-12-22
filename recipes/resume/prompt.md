Build me a **clean, single-page web resume (CV)** as a **plain HTML & CSS** site —
one `index.html` plus a small CSS and JS file, no framework and no build step, so it
opens straight in a browser.

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's your name and current role/title?
2. What are your 3–4 most recent roles? (employer, dates, and a line on what you did)
3. What key skills should I highlight, and do you want a "Download PDF" button?
4. Where should people reach you — email, location, and any links (site, LinkedIn)?

**Then build a complete, polished, responsive site with:**

- A **header** with my photo, name, role, a one-line summary, and a contact row
  (email, phone, location, website, LinkedIn) with small inline icons.
- A short **Profile** paragraph in my voice.
- An **Experience timeline** — each role with title, employer, dates, a one-line
  summary, and 2–3 bullet points that lead with concrete outcomes and numbers.
- A **Selected work** list with links to case studies or projects.
- A **Skills** sidebar — tag chips for craft and tools, plus a few labelled
  proficiency meters that fill in as they scroll into view.
- An **Education** block, and a small "Beyond work" / languages block.
- A **"Download PDF"** button that triggers the browser print dialog.

**Design & content notes:**

- Editorial and calm: an off-white canvas with a single white "paper" card, a
  serif display face (e.g. Fraunces) for headings and a clean sans (e.g. Inter)
  for body, one restrained accent color (a deep evergreen works well), and a real
  two-column layout (main + sidebar) that stacks on mobile.
- Include a dedicated **print-to-PDF stylesheet** (`@media print`) that hides the
  toolbar and badge, switches to high-contrast black ink, keeps the two columns,
  prevents roles from breaking across pages, and fits cleanly onto one page.
- Use realistic content based on my answers — never "lorem ipsum". Invent
  believable, specific bullet points (with numbers) if I leave gaps.
- Use real images. Pull free photos that fit — a professional headshot and a
  minimal desk/notebook footer image — e.g.
  `https://picsum.photos/seed/headshot-1/480/480` (vary the seed), and add
  descriptive `alt` text.
- No build step — a single `index.html` with a linked CSS and JS file. Make the
  "Download PDF" button call `window.print()`, and animate the proficiency meters
  with an `IntersectionObserver` (respecting `prefers-reduced-motion`).
- Keep it accessible (semantic HTML, a skip link, labelled contact links, good
  contrast, visible focus styles, keyboard support).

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

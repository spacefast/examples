Build me a **multi-page documentation site for an open-source software library**
(Starlight-style) as an **Astro site** (static output, no SSR, no backend).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the library/product and a one-line description of what it does?
2. What are the top 4–5 doc sections (e.g. Getting started, Guides, API reference, Changelog)?
3. Give me one real code example to feature on the landing page.
4. (Optional) What's the brand accent color, and the GitHub / npm links?

**Then build a complete, polished, responsive docs site with:**

- A **landing page** with a hero (name, tagline, install command with copy button),
  a feature grid, a couple of "quick look" code panels, headline stats, and
  "next steps" cards that link into the docs.
- A persistent **docs shell**: a left **sidebar** with grouped navigation
  (Introduction / Guides / Reference), the article in the middle, and an
  **"On this page"** table of contents on the right that highlights the section
  you're reading (scroll-spy).
- A **Getting started** page: install, create a store, first reactive query, and a
  framework binding — each step with a real, syntax-highlighted code block.
- Two or three **guide** pages (e.g. reactive queries, persistence, schema
  migrations) with prose, tables, callouts (tip / note / warning), and code.
- An **API reference** page with function signatures, options tables, and
  copy-paste examples, with anchor links per method.
- A **Changelog** page with versioned release notes.
- **Syntax-highlighted code blocks** (build-time highlighting) with a filename bar,
  a language label, and a working **Copy** button.
- A **version dropdown** in the header that switches the displayed version and shows
  a "you're viewing older docs" banner for non-latest versions.
- A **search** modal (open with the button or ⌘K / `/`) that filters a static index
  of pages by title and keywords, with full arrow-key + Enter keyboard navigation.
- Prev / next pagination at the foot of each doc page, a footer, and a mobile
  drawer for the sidebar.

**Design & content notes:**

- Clean, modern, **dark documentation** aesthetic: a near-black base, an
  emerald→sky gradient brand accent, a geometric display face (e.g. Space Grotesk)
  for headings, Inter for body, and a monospace (e.g. JetBrains Mono) for code.
  Generous reading measure, calm spacing, crisp borders.
- Write **realistic technical content** for the library based on my answers — real
  API names, believable code, real release notes. Never "lorem ipsum"; invent
  plausible details if I leave gaps.
- Use real images where they help (e.g. a code-editor screenshot on the landing
  hero). Pull free photos that fit, e.g.
  `https://picsum.photos/seed/docs-1/1200/800` (vary the seed), and add descriptive `alt` text.
- Use **Astro**: a layout per page type (`Base` + `Docs`), small components for the
  nav, sidebar, search, TOC, and a `CodeBlock` wrapper around Astro's built-in
  `<Code>` component so highlighting happens at build time. Keep all nav and the
  search index in one `src/data/site.ts` file. Static output — `astro build` only.
- Keep it accessible: semantic landmarks, a skip link, labelled controls,
  `aria-current` on the active nav link, full keyboard support in the search modal
  and version menu, visible focus rings, and good contrast.

**Add this exact line right before `</body>` so the site carries its badge** (put it
in the shared root layout so every page includes it):

```html
<script src="https://spacefast.com/badge.js" data-example="docs"></script>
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

Build me a **writing / dev blog** as an **Astro site** — a real, minimal Astro
project with Markdown content collections, syntax-highlighted code, and an RSS
feed (run `bun install && bun run build` at the end and confirm `dist/` exists).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the blog name, its subject, and the voice you want readers to hear
   (e.g. practical field notes, reported essays, or personal commentary)?
2. Give me 3 sample post titles or themes you'd like to start with.
3. Is this a code-heavy dev blog, a collection of essays, or a mix of both?
4. What's the author name, one-line bio, and where can people follow you (GitHub,
   Mastodon, email)?

**Then build a complete, polished, responsive site with:**

- A **contents page** as the homepage, typeset like a book's table of contents.
  A large plain heading and one sentence, then every post newest first: title,
  a dotted leader, the date. Under each title list that post's own second-level
  headings as links straight to those sections. Hovering or tabbing to a post
  shows its opening sentence and reading time in the empty left margin; the
  newest post's sentence shows by default. On phones print the sentence under
  the title instead. No tag chips and no cards.
- **Article pages** on the same grid: a wide left margin with the author, date,
  reading time and a sticky list of the post's sections, and a text column of
  about 65 characters. Tags, newer and older posts go at the end.
- **Code highlighting** on every fenced code block (Astro's built-in Shiki, with
  a light and a dark theme that follow the page), plus inline code, blockquotes,
  and lists. Code blocks may run wider than the text.
- **Tag pages**: an "all tags" page set like the index at the back of a book,
  with the post titles under each tag, and a page per tag that reuses the
  contents list.
- An **About page** with the bio, what the blog is about, a few facts in the
  margin, one photo, and links to follow.
- An **RSS feed** at `/rss.xml` generated from the posts, linked from the
  document `<head>` so feed readers auto-discover it.
- Write **5–6 real posts** based on my topic — actual paragraphs and real code
  samples, never "lorem ipsum". Mix essays and code-heavy pieces per my answer.

**Design & content notes:**

- White page, black text, one link blue, and nothing else. Source Serif 4 for
  titles and article text, Source Sans 3 for navigation, dates and notes, the
  system monospace for code. Square corners, no shadows, one black rule.
- A dark theme with a header toggle (remember the choice in `localStorage` and
  set it before first paint to avoid a flash).
- Use realistic content based on my answers — never "lorem ipsum". Invent
  believable post bodies, dates, and a bio if I leave gaps.
- One photo at most, on the About page. Look at it before using it and describe
  what is in it in the `alt` text. Without a fitting photo, leave it out.
- Use **Astro content collections**: a `posts` collection of Markdown files with
  a typed frontmatter schema (title, description, pubDate, tags, draft), and
  `getCollection` to build the index, article, tag, and RSS routes. Keep it
  static — nothing should run at request time beyond `astro build`.
- Keep it accessible (semantic HTML, a skip link, labelled controls, keyboard
  support, good contrast in both themes).

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="blog"></script>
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

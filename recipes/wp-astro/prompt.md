Build me a **headless WordPress blog** on **Spacefast**. Use `@spacefast/wordpress` to read public posts at build time and `@spacefast/astro` to integrate Astro with Spacefast. Keep WordPress as the editor and serve static HTML to readers.

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What public WordPress site should I read? Give me its HTTPS address, or use `https://wordpress.org/news`.
2. What should the blog be called (the title in the header and browser tab)?
3. Which categories, authors, or content types should be featured or excluded?
4. What's the one ink color besides black (a hex like `#b3121d`), and which story
   should lead if not the newest?

**Then build a complete, polished, responsive site with:**

- Add `spacefastAstro()` from `@spacefast/astro` to the Astro integrations. In the build-time loader, use `createWordPressClient({ url })` from `@spacefast/wordpress` and call `client.posts.list({ perPage: 12, _embed: true })`. Share the result between the index and article pages. Use the embedded authors, images and categories, decode titles, and sanitize excerpts and article HTML.
- A **newspaper front page**: the name set as wide as the page, a bar in the ink color with today's edition date, the tagline and a source link, then three columns. The newest post leads in the middle with a large headline and its first three paragraphs in two columns. Posts without a picture run as text down the left, posts with one run down the right, and the rest fill a four-column lower half.
- Every story prints its headline, writer, date and opening paragraph as real text. No cards, tags, avatars or excerpts that end in "[…]".
- A static page per post (`/<slug>/`) generated with `getStaticPaths`: headline, writer, date, reading time and categories in one plain sentence, the featured picture unless the article already opens with it, and the post's rendered HTML as clean prose (headings, figures, galleries, tables, blockquotes, lists, code). List the other front-page stories beside it.
- A one-line footer with the name and the source.

**Design & content notes:**

- White paper, black text, and the one ink color for the bar and links. Playfair Display for the name and headlines, Source Sans 3 for text. Thin vertical rules between columns and a double rule at the fold. No boxes, shadows or rounded corners.
- Real content only — every post comes from the live WordPress API, never "lorem ipsum".
- **Real pictures or none.** Some posts have no featured image. Prefer the large size of the `_embedded` featured media, then its original, then `jetpack_featured_media_url`. Without one, print the story as text. Never draw a placeholder.
- Keep WordPress's rendered HTML safe to drop in, and make sure images inside post content keep their aspect ratio (`height: auto`) so nothing stretches.
- Use Astro's static output (`astro build` → `dist/`). No SSR adapter, no runtime fetch.
- Keep it accessible: semantic HTML, a skip link, alt text on images, labelled landmarks, visible focus states, and good contrast.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="wp-astro"></script>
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

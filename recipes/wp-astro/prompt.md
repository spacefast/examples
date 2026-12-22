Build me a **headless WordPress blog** on **Spacefast**. Use `@spacefast/wordpress` to read public posts at build time and `@spacefast/astro` to integrate Astro with Spacefast. Keep WordPress as the editor and serve static HTML to readers.

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What public WordPress site should I read? Give me its HTTPS address, or use `https://wordpress.org/news`.
2. What should the blog be called (the title in the header and browser tab)?
3. Which categories, authors, or content types should be featured or excluded?
4. What's the accent color (a hex like `#0b6e4f`), and should the visual tone feel
   like a newspaper, magazine, or personal blog?

**Then build a complete, polished, responsive site with:**

- Add `spacefastAstro()` from `@spacefast/astro` to the Astro integrations. In the build-time loader, use `createWordPressClient({ url })` from `@spacefast/wordpress` and call `client.posts.list({ perPage: 12, _embed: true })`. Share the result between the index and article pages. Use the embedded authors, images and categories, decode titles, and sanitize excerpts and article HTML.
- A blog index: a full-width lead story followed by a responsive grid of post cards, each with featured image, category tags, title, excerpt, author + avatar, date, and reading time.
- A static page per post (`/<slug>/`) generated with `getStaticPaths`: title, category tags, author + avatar, date, reading time, a featured-image banner, and the post's rendered HTML styled as clean editorial "prose" (headings, figures, blockquotes, lists, code).
- A short header strip that explains: **"Content from WordPress, rendered statically with Astro, hosted on Spacefast."** plus a small "Source: <site>" link.
- A footer crediting the WordPress REST API source, Astro, and Spacefast.

**Design & content notes:**

- Editorial-magazine feel: a serif display face for headings (a system serif stack is fine — no heavy web fonts needed), a clean sans for body, generous whitespace, warm off-white background, and the one accent color used for tags, links, and buttons.
- Real content only — every post comes from the live WordPress API, never "lorem ipsum".
- **Handle missing featured images** with a tasteful placeholder (a soft tinted panel with the post's first initial), not a broken image. Some WordPress posts have no featured image — prefer the `_embedded` featured media, fall back to `jetpack_featured_media_url` if present, otherwise show the placeholder.
- Keep WordPress's rendered HTML safe to drop in, and make sure images inside post content keep their aspect ratio (`height: auto`) so nothing stretches.
- Use Astro's static output (`astro build` → `dist/`). No SSR adapter, no runtime fetch.
- Keep it accessible: semantic HTML, a skip link, alt text on images, labelled landmarks, visible focus states, and good contrast (auto-pick black/white text on the accent).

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

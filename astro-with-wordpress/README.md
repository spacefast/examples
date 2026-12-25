# Open Press · Astro with WordPress

[Open the live site](https://open-press.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fopen-press).

Build a static publication from public posts on an **existing WordPress site**.
Use Node.js 24. The commands below run the
[Spacefast CLI](https://spacefast.com/docs/cli/) with `npx`.
The default source is [WordPress.org News](https://wordpress.org/news/).
Your build needs network access to the source.

```sh
npm ci
npm run dev
```

To use another site, copy [`.env.example`](.env.example) to `.env` and set
`WORDPRESS_URL` to the site's HTTPS address. Restart the dev server. For
repository builds, set the same build variable on your Space.

[The loader](src/lib/posts.ts) uses `@spacefast/wordpress` to read up to six
recent posts, decodes titles and excerpts, and sanitizes the article HTML.
Astro writes an index and `dist/posts/<slug>/index.html` for each story.
`@spacefast/astro` checks routing conventions during the build.

Run `npx --yes spacefast@0.17.0 build`, then `npm run preview`. Open a story
and follow its source link. Run `npx --yes spacefast@0.17.0 publish --target preview`
here to share the snapshot. Rebuild after changing WordPress content.
For updates without a rebuild, see
[Astro with Collections](../astro-with-spacepress/).

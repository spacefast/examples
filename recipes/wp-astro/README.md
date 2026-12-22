# The WordPress Dispatch

[Open the live site](https://wp-astro.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fwp-astro) or [start from the prompt](./prompt.md).

Use an existing public WordPress site as the newsroom for a static Astro
newspaper. The demo reads [WordPress.org News](https://wordpress.org/news/).
The home page and each article are ordinary HTML on Spacefast.

## Build and preview

From this directory, use Node.js 24 and run the following commands.

```sh
cd site
npm ci
npm run build
npm run preview
```

Open the preview address and follow a headline to its article. The build
needs access to WordPress. Readers can browse the generated pages without
a running WordPress API. Rebuild to pick up new posts.

## Change the source

Set the `WORDPRESS_URL` build variable to your public site's HTTPS address
or edit [the configuration](site/src/config.ts). The same file holds the
publication name, tagline, ink color and post limit.

[The loader](site/src/lib/wp.ts) creates a client with `@spacefast/wordpress`.
Its `posts.list` call asks WordPress to embed authors, featured media and
categories. The home page and [article routes](site/src/pages/[slug].astro)
share the results. A missing featured image falls back to the Jetpack image.
Posts with no image at all are printed as text columns.

[The front page](site/src/pages/index.astro) leads with the newest post, runs text
stories on the left and picture stories on the right, and puts the rest below.

[The Astro integration](site/astro.config.mjs) uses `@spacefast/astro`
to check routing rules. Astro writes the static build to `dist/`. Run
`npm test` from `site/` to check the loader with offline sample data.

[Build your own with the recipe](./prompt.md).

# The WordPress Dispatch

Use an existing public WordPress site as the newsroom for a static Astro
magazine. The demo reads [WordPress.org News](https://wordpress.org/news/).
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
publication name, tagline, accent color and post limit.

[The loader](site/src/lib/wp.ts) creates a client with `@spacefast/wordpress`.
Its `posts.list` call asks WordPress to embed authors, featured media and
categories. The home page and [article routes](site/src/pages/[slug].astro)
share the results. A missing featured image falls back to the Jetpack image
or the first letter of the headline.

[The Astro integration](site/astro.config.mjs) uses `@spacefast/astro`
to check routing rules. Astro writes the static build to `dist/`. Run
`npm test` from `site/` to check the loader with offline sample data.

[Build your own with the recipe](./prompt.md).

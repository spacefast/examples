# Edition No. 12 · Static Next.js

[Open the live site](https://static-essays.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fstatic-essays).

Use Node.js 24. The commands below run the
[Spacefast CLI](https://spacefast.com/docs/cli/) with `npx`.
Run these commands from this directory.

```sh
npm ci
npm run dev
```

Open an essay or the colophon. Each has a direct URL and works with JavaScript
disabled. Add an entry to [the issue](app/essays.ts) and run
`npx --yes spacefast@0.17.0 build`.
The [essay route](app/essays/[slug]/page.tsx) uses `generateStaticParams` to
export one HTML page per slug.

[`next.config.mjs`](next.config.mjs) sets `output: "export"` and enables
trailing slashes, so `/essays/the-useful-edge/` maps to
`out/essays/the-useful-edge/index.html`. Run
`npx --yes spacefast@0.17.0 publish --target preview` here to publish the files.
For cookies and route handlers, see
[the server-rendered example](../nextjs/).

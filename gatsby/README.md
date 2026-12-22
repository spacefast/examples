# Gatsby on Spacefast

[Open the live site](https://gatsby-site.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fgatsby-site).

Choose Gatsby for a React site whose pages can all be generated at build time.
This neighborhood guide has a [homepage](./src/pages/index.js), an
[About page](./src/pages/about.js), and a [custom 404](./src/pages/404.js)
that share a [layout](./src/components/layout.js).

Use Node.js 24, npm, and the [Spacefast CLI](https://spacefast.com/docs/cli/).
From this directory, preview your edits with Gatsby.

```sh
npm ci
npm run dev
```

Follow **About** and **Places** to check navigation. Stop the dev server
before building, since both commands write to `.cache/` and `public/`.

```sh
sf build
```

[Framework detection](https://spacefast.com/docs/guides/frameworks/) finds
`gatsby` in [`package.json`](./package.json) and runs `npm ci` and
`npm run build`. Look for `public/index.html`, `public/about/index.html`, and
`public/404.html`. Run `sf publish` from the project directory when ready.
The static output needs no server adapter.

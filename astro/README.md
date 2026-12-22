# Early Birds · Static Astro

[Open the live site](https://early-birds.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fearly-birds).

A pocket guide with original SVG illustrations, a route for each bird and no
browser JavaScript. Use Node.js 24. The commands below run the
[Spacefast CLI](https://spacefast.com/docs/cli/) with `npx`.
Run these commands here.

```sh
npm ci
npm run dev
```

Open a bird from the index. Follow the next bird link to walk the whole route.
Edit [the field notes](src/birds.ts) to change a call or add a species.
[The plate](src/components/Plate.astro) uses each bird’s colors and bill length.

Run `npx --yes spacefast@0.17.0 build` to generate the index and
`dist/birds/<slug>/index.html` for each entry. Use `npm run preview` to check
the static output or `npx --yes spacefast@0.17.0 publish --target preview`
to try it on a Space. For editorial changes after a build, see
[Astro with Collections](../astro-with-spacepress/).

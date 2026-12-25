# The Copper Skillet

[Open the live site](https://recipes.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Frecipes) or [start from the prompt](./prompt.md).

A weeknight recipe blog by an invented home cook, Nora Whitfield, built with Vite and
React. The ingredients stay in view while you cook: a sticky column on a wide screen, a
pinned drawer on a phone. They scale with the servings into kitchen fractions and count
what you've prepped. The site also has a searchable, filterable index of eight recipes,
a one-page print view, an about page and a newsletter signup.

The pictures are drawn, not photographed. [`site/src/Dish.jsx`](site/src/Dish.jsx) draws
each dish from above out of its own ingredients. Recipes live in
[`site/src/data.js`](site/src/data.js), and `prompt.md` builds a version for any cook.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each subscriber in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npm install
npm run build
npx --yes spacefast@0.19.0 publish dist --wait
```

# Offcuts

[Open the live site](https://newsletter.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fnewsletter) or [start from the prompt](./prompt.md).

A weekly newsletter site built as plain HTML and CSS with a little vanilla
JavaScript and no build step. "Offcuts" is written by Mara Ellison, a designer in
Bristol. The home page is the latest issue in full, and the subscribe form is one
line printed on a strip of green paper that lies across the letter. There is an
archive of fourteen numbered issues, three fully written issue pages, an about page
and a subscribe page with plain answers. Everything is set in Newsreader on white,
and each issue has its own SVG drawing cut from the same green.

The form shows its confirmation only after the address is saved, and remembers
returning readers. `script.js` works out sample issue dates from today so the
newest is always last Thursday's; delete that block when you publish real issues.
Built from `prompt.md`; see `meta.json` for the live link.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each subscriber in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```

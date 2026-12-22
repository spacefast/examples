# The Tidal Wolves

[Open the live site](https://band.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fband) or [start from the prompt](./prompt.md).

A one-page site for a fictional Portland folk quartet, laid out like a two-ink tour poster (`site/public/index.html` plus one CSS and one JS file, no build step). The five track names are the poster's type. Tap one and it plays, filling with ink from left to right, with the controls right under it. The wolf is one inline SVG, reused on the poster, the record sleeve, the tee and the tote. Tour dates are worked out from today in `site/public/assets/app.js`, and a show whose date has passed reads "Played". The mailing list validates input, saves to a private inbox and remembers a returning visitor. `prompt.md` is the copy-paste prompt that recreates the site from a few answers and publishes it to Spacefast.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each mailing-list signup in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```

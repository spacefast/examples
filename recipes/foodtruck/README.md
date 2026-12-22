# Kimchi Taco Co.

[Open the live site](https://foodtruck.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Ffoodtruck) or [start from the prompt](./prompt.md).

A site for a Korean-Mexican taco truck that answers one question first: where is it
today? The first screen is a painted SVG map of the week across Los Angeles, with the
truck parked at the current stop. The list beside it opens today's hours, address and
directions, and any pin or day opens another stop. When today's stop closes, the truck
moves on to the next one. Below are the menu and a catering quote form. Plain HTML, CSS
and JavaScript with no build step. The schedule is a short list at the top of
[`site/public/app.js`](site/public/app.js).

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each catering request in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```

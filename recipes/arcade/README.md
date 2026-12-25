# Quarter Up Barcade

[Open the live site](https://arcade.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Farcade) or [start from the prompt](./prompt.md).

A site for a fictional arcade bar in Fishtown, Philadelphia. The first screen is a
playable cabinet: any key starts Brick Buster, and it also takes a mouse, a finger or the
buttons on the control panel. It keeps score, gets harder each wave, pauses when it
scrolls out of view, and saves the high score in the browser. Beside it is today's event.
The cabinets, the tournament week and the draft list are set like high-score tables, and
the back room has a request form. Plain HTML, CSS and JavaScript with no build step. The
game is in [`site/public/game.js`](site/public/game.js).

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each party request in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```

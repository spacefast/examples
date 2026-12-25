# OFFCUTS No. 01, Night Bloom

[Open the live site](https://zine.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fzine) or [start from the prompt](./prompt.md).

A scrollable, art-directed web zine built as a single self-contained `site/public/index.html`
with no build step. It's a fictional risograph art-and-writing issue about the city after
dark, laid out as seven full-viewport magazine spreads: a display-type cover, an editor's
letter with a drop cap, an asymmetric photo essay ("After hours"), a full-bleed poem
("Sodium"), an interview with a neon-sign restorer ("The neon doctor"), four field-note cards
("Specimens of the dark"), and a colophon. The riso look is rendered live in the browser:
film-grain and halftone overlays, three spot inks over a black key plate, every headline
printed slightly out of register, and photos tinted to a single ink with CSS blend modes. Two
pictures are drawn as SVG in the same inks. A running header shows the issue number and a
counter that follows the scroll. The signup validates the address, confirms once it is saved,
and remembers returning readers. `prompt.md` is the copy-paste prompt that recreates the zine
from a few answers and publishes it live to Spacefast.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each subscriber in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```

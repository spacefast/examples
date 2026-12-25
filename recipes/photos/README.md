# Eliot Vance Photography

[Open the live site](https://photos.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fphotos) or [start from the prompt](./prompt.md).

A portfolio for a fictional landscape-and-travel photographer, built as a small static Astro project. Every photo gets a full screen, and the bar, caption and space around it take a colour sampled from that photo, so the page changes as you scroll. The home page leads with one frame from each of four series: *The Cold Coast* (Iceland), *Long Exposure* (the Oregon coast), *In Studio* (black-and-white portraits) and *From Above* (desert aerials). Each has its own `/series/<slug>` page with captions, a frame counter, arrow keys and a contact sheet. There is an About page, prints drawn to scale, and a contact form that saves each message to a private inbox.

All words, photos and colours live in `site/src/data/portfolio.ts`. `tone` is the colour a photo gives the page, and the text switches between black and white to stay readable on it. Build with `cd site && bun install && bun run build`. The copy-paste prompt is in [`prompt.md`](./prompt.md).

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each message in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npm install
npm run build
npx --yes spacefast@0.19.0 publish dist --wait
```

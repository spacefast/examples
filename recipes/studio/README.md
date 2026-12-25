# Northbound Studio

[Open the live site](https://studio.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fstudio) or [start from the prompt](./prompt.md).

A portfolio for a fictional four-person design studio in Portland, Oregon, built as a no-build vanilla-JS site (`index.html`, `styles.css`, `app.js`). The studio is black on white, so every color on the page belongs to one of six invented clients: *Sorrel & Thrum*, *Pellam Quay*, *Otterhum*, *Mothlamp Coffee*, *Tonnewell*, and *Quillfen Press*. Each project fills the width of the page with work drawn for it: packaging, a booking site, a logo that moves, coffee bags, a data graphic, and a shelf of books. Buttons filter them by discipline, and the Sorrel & Thrum case study opens in place with the packaging before and after.

The drawings are plain SVG files in `site/public/work/`, with lettering already converted to outlines. The Otterhum logo sits inline in `index.html` so CSS can animate it. The inquiry form checks each field and saves to a private inbox.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each inquiry in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```

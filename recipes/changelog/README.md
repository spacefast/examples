# Plank changelog

[Open the live site](https://changelog.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fchangelog) or [start from the prompt](./prompt.md).

A product changelog for **Plank**, a fictional local-first markdown notes app, built as a static
site with no build step. A **ruler** from March to June 2026 stays at the top of the page with one
mark per release at its true date. The marks are links, their height follows the version number,
and the filters (All, New, Improved, Fixed) fade the ones that don't match. The page opens
pre-filtered from `?filter=new`.

Each release has its date, version, a large title and notes, and four of them have a full-width
picture of the feature built in HTML. The version copies a deep link. There is a light/dark
switch, a subscribe form that saves for real, and an RSS feed with the same entries. Hanken
Grotesk on white, with green only for New.

The releases live in [`site/public/index.html`](site/public/index.html) and the script draws the
ruler from them. Update [`site/public/feed.xml`](site/public/feed.xml) when you add one.
[`prompt.md`](./prompt.md) builds your own version.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each subscriber in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```

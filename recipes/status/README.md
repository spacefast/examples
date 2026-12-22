# Northwind Status

[Open the live site](https://status.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fstatus) or [start from the prompt](./prompt.md).

A public status page for a fictional developer API, built as a static site with no build step.
It answers one question first: a very large "Yes." or "No.", worked out from the worst service,
followed by the sentence that says why. Below it are the active incident as a UTC log, one line
per service on a shared 90-day scale, scheduled maintenance, incident history, and a subscribe
form that saves for real. Each mark on a line links to its report.

White page, black Inter Tight, and green, amber and red used only for status. The services and
their history are at the top of [`site/public/app.js`](site/public/app.js), and dates count
back from today. See [`prompt.md`](./prompt.md) to build your own version.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each subscriber in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```

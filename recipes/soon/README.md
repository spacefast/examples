# Soon by Northpeak

[Open the live site](https://soon.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fsoon) or [start from the prompt](./prompt.md).

A single-screen "coming soon" page for a fictional metrics tool, built as a no-build-step
vanilla-JS app. A mountain stands in front of a sky that depends on the launch date: night
months out, dawn as the days run down, daylight on launch day. The days left are the largest
thing on the page. Below them are the headline and an early-access form that validates, saves
for real and remembers a returning visitor.

One date in [`site/public/assets/app.js`](site/public/assets/app.js) drives the count, the sky
and the sun. The example always counts to the next March 16 so it never goes stale; the comment
beside it shows how to set a fixed date. The type is Sora and the drawing is inline SVG.
[`prompt.md`](./prompt.md) recreates the page from a few answers.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each waitlist signup in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```

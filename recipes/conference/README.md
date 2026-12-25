# DevHorizon

[Open the live site](https://conference.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fconference) or [start from the prompt](./prompt.md).

A site for DevHorizon, a fictional one-day, single-track web development conference in
Lisbon, built as a static Astro project. The day is drawn as one horizon: left is doors at
08:30 and right is the end of the terrace party at 19:30. Dragging across it moves the sun
along its October arc and shows the session at that hour. Each talk has its own tile
pattern, used on the horizon and in the programme. Below are tickets, the venue, questions,
a code of conduct and a working signup for next year. All people, companies, hotels and
the venue are made up.

The content lives in [`src/data/conf.ts`](site/src/data/conf.ts). Set `DATE` there to your own
day and `ZONE` to the venue's time zone. While it is empty, the example uses the next third
Friday in October, and moves on to the next year after the day. On the day the page shows who
is on stage. With your own `DATE`, it closes tickets afterwards and points to the signup.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each signup in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npm install
npm run build
npx --yes spacefast@0.19.0 publish dist --wait
```

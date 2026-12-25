# RamHacks

[Open the live site](https://hackathon.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fhackathon) or [start from the prompt](./prompt.md).

A site for a free 36-hour student hackathon at the fictional Rampart State University,
built as plain HTML, CSS and JavaScript with no build step. The first screen is a race bib
with a 36-hour dial on it. The schedule stands around the dial, each item joined to its
hour. Selecting one turns the hand and shows the details. Below are the prizes, questions,
the event's own code of conduct, and a registration form that prints a bib with your name.
All sponsors are made up.

Set `DATE` at the top of [`app.js`](site/public/app.js) to your own Saturday and `ZONE` to
the venue's time zone. While it is empty, the example uses the next third Saturday in
October, and moves on to the next year on Sunday at 8:00 PM. During the event the dial shows
the time until hacking begins and then until submissions close. With your own `DATE`, the form
becomes a waitlist afterwards. The inbox shows the year and which list each person joined.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each registration in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```

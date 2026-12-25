# Help Fund the Maple Street Mural

[Open the live site](https://fundraiser.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Ffundraiser) or [start from the prompt](./prompt.md).

A one-page campaign for a fictional neighborhood cause: raising $24,000 to paint a
90-foot mural. The wall is the progress bar. It is drawn as 480 blocks at $50 each, with
the artist's sketch on every block and the finished paint on the pledged ones. Selecting
a painted block shows who pledged it, and selecting a supporter lights up their blocks.
The pledge form takes a preset or custom amount and saves it for an organizer to approve.
Approved pledges join the total, the list and the painted wall. The page also has a
budget table, four suggested amounts and share links. It is plain HTML, CSS and
JavaScript with no build step. [`mural.js`](site/public/assets/mural.js) draws the wall and
[`app.js`](site/public/assets/app.js) runs the page. `prompt.md` is the copy-paste prompt
that recreates it from a few answers.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each pledge in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV. Entries stay hidden until you choose **Show on the wall**.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```

# Window Seat

[Open the live site](https://window-seat.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fwindow-seat).

Leave a note about the ride home. Other readers see the newest notes first.
This is the Spacefast app version of the [Zero comments lesson](../zero/).
It needs no email account, spam service, or client framework.

## Run locally

Use Node.js 22.19 or newer, `npx`, and the [Spacefast CLI](https://spacefast.com/docs/cli/).
Tested with `spacefast@0.17.0`. Run these commands in this directory.

```sh
sf check
sf build
sf dev
```

The build produces `.spacefast/build-output.tgz`. The first dev run sets up
WordPress Studio with a local SQLite database. Open the URL printed by the CLI.

1. Enter a nickname and a note containing only spaces. Choose **Post note**.
   The server rejects the note and keeps the nickname.
2. Enter a real note. It appears at the top of **Along the way**. Reload the
   page to check that it was saved.
3. Try another tab. The `Live` region lets Spacefast refresh the board without
   replacing the form.

## Follow a note

| File | What to look for |
| --- | --- |
| [spacefast.config.ts](./spacefast.config.ts) | The inline `app` setting enables the Spacefast app. |
| [sp/comments.ts](./sp/comments.ts) | The table allows public reads. Only the rate-limited `addComment` mutation writes, after trimming and validating both fields. |
| [sp/app/page.tsx](./sp/app/page.tsx) | A regular form posts to the mutation. `useFormState` supplies the result or error. The page lists the latest 20 notes by descending ID. |
| [sp/app/window.css](./sp/app/window.css) | Page styles, including the stop markers beside the notes. |

**Treat the board as public.** Notes appear immediately and nicknames are
self-reported. Limit access to a trusted group or add moderation before inviting
strangers. The board keeps no email addresses and sends no notifications.

## Test the running app

Keep `sf dev` open. In a second terminal in this directory, run the test against
the default local port.

```sh
node --test test/comments.test.mjs
```

For a different port, pair `sf dev --port 4210` with
`PORT=4210 node --test test/comments.test.mjs`. The test leaves one note in the
local database. It checks validation, persistence and escaping of HTML entered as
text. The mutation allows five attempts per minute per signed-out address.

Next, try [Field Notes](../spacepress-kitchen-sink/) for editorial content,
dynamic routes and an HTTP API.

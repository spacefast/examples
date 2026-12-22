# Maya & Daniel

[Open the live site](https://invitation.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Finvitation) or [start from the prompt](./prompt.md).

A wedding invitation for a Sonoma vineyard celebration, built as a small static Astro
project. It arrives as a folded card with a drawn vine on the cover, then swings open to
the invitation on the left and the RSVP on the right. Accepting reveals the guest count,
meal and song fields. Below it are the insert cards: the day, travel and stay, our story,
gifts and questions. All names, places and shops are made up.

The content lives in [`src/data/wedding.ts`](site/src/data/wedding.ts). Set `DATE` there to
your own day and `ZONE` to the venue's time zone. While it is empty, the example uses the
next third Saturday in September that guests can still reply to, and moves on to the next
year when replies close. With your own `DATE`, the card says "Married" after the day and the
RSVP becomes a note form. An open page follows these changes and asks the guest to answer
again. The copy-paste prompt that produces the site is in [`prompt.md`](./prompt.md).

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each RSVP in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npm install
npm run build
npx --yes spacefast@0.19.0 publish dist --wait
```

# Mia's 30th

[Open the live site](https://party.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fparty) or [start from the prompt](./prompt.md).

A birthday invite for a fictional rooftop party, built as a static Astro project. Under the
headline is a dance floor whose tiles spell 30. Every guest who says yes lights one more.
The RSVP form comes next: accept or decline, guest count, a +1 name when bringing someone, a
dietary preference, allergies and a song, or a note for the host. Below it are the night
hour by hour, the dress code and food, and directions with a drawing of the building.

The content lives in [`src/data/party.ts`](site/src/data/party.ts). Set `DATE` there to your
own day and `ZONE` to the venue's time zone. While it is empty, the example uses the next
fourth Saturday in July that guests can still reply to, and moves on to the next year when
replies close. With your own `DATE`, the page thanks everyone after the day and the form takes
notes. An open page follows these changes and asks the guest to answer again. `prompt.md` is
the copy-paste prompt that recreates the site.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each RSVP in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The floor reads the `floor` query, which returns the number of guests for this party's date and nothing about them.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npm install
npm run build
npx --yes spacefast@0.19.0 publish dist --wait
```

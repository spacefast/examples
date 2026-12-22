# Maya & Daniel — June 2026

An elegant multi-section wedding website for a Sonoma vineyard celebration, built as
a small static Astro project. It opens on a full-bleed hero with the couple's names
and a live countdown ticking toward the exact ceremony time, then flows through Our
Story (a dated timeline and the proposal), The Details (ceremony/reception times,
venue address with a Maps link, and dress code), Travel & Stay (airports, a hotel
room block with a booking code, and shuttle info), a photo gallery, registry cards, a
**RSVP form** that saves each reply, validates and reveals meal/guest/song fields when a
guest is attending before showing a warm confirmation, and an FAQ accordion. Warm
ivory-and-olive palette, Cormorant Garamond over Mulish, all content driven from a
single `src/data/wedding.ts` file. Build with `bun install && bun run build`. The
copy-paste prompt that produces it lives in [`prompt.md`](./prompt.md).

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each RSVP in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.

```sh
cd site
npm install
npm run build
npx --yes spacefast@0.17.0 publish dist --wait
```

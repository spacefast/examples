# Ironclad Barber Co.

A polished single-page site for a classic-meets-modern Brooklyn barbershop, built as
plain HTML, CSS, and a touch of vanilla JavaScript — no build step. It pairs a
full-bleed hero and "Book a chair" CTA with a services-and-prices grid, four named
barber profiles, a cuts gallery, and a hours-and-location block that highlights the
current day and shows a live open/closed status. The booking form validates and
returns a friendly, personalized success state after the reply is saved. Built from
`prompt.md` and published to Spacefast — see `meta.json` for the live link.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each booking request in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```

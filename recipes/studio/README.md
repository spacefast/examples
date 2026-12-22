# Northbound Studio

A work-first portfolio for a fictional brand-and-web design studio in Portland, Oregon,
built as a no-build vanilla-JS site (`index.html` + `styles.css` + `app.js`). It opens
on a confident statement hero ("We build brands people remember"), then a **selected
work** grid of six projects — *Aster &amp; Oak*, *Harbor Collective*, *Cadence*,
*Northstar Roasters*, *Veridian*, and *Juniper Press* — with **Branding / Web / Motion**
filter chips toggled in JavaScript. A dark featured case study includes a tap-to-compare
before/after, followed by a numbered services list, a studio-philosophy + team section, a
client logo strip, and an inline-validated contact form that shows a personalized success
state. Editorial styling pairs a Fraunces serif display with Space Grotesk, on warm paper
with a vermilion accent; it's mobile-first, accessible (skip link, labelled fields,
keyboard support), and ships with the Spacefast badge.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each enquiry in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.

```sh
cd site
npx --yes spacefast@0.17.0 dev
```

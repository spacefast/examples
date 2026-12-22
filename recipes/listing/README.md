# 1428 Vista Del Mar

A single-property listing microsite for a fictional $4.295M coastal-contemporary home in
La Jolla, CA, built as a minimal Vite + React app. It pairs an editorial, coastal-luxury
look (ivory and ocean-ink with a brass accent, Cormorant Garamond over Inter) with the
stateful UI a real listing site needs: a full-screen photo gallery with a keyboard-driven
lightbox, a live mortgage estimator (sliders for price, down payment, and rate plus a
term toggle, with a P&I / tax / insurance breakdown), an interactive SVG floor plan with a
level switcher, a neighborhood panel, and a schedule-a-tour form that resolves to a
confirmation state. All content lives in `site/src/data.js` so it re-skins for any
property in minutes; nothing touches a backend. Build with `cd site && bun install && bun
run build`.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each tour request in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.

```sh
cd site
npm install
npm run build
npx --yes spacefast@0.19.0 publish dist --wait
```

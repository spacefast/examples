# Help Fund the Maple Street Mural

A one-page fundraising campaign site for a fictional neighborhood cause — raising $24,000 to paint a 90-foot community mural — built as a no-build-step vanilla-JS app (`site/public/index.html` plus a CSS and JS file). It pairs an emotional cause story with a working donation flow: an animated progress bar that fills toward the goal, a donate button and modal (preset or custom amount, name, optional note, anonymous toggle) that validates input, shows a thank-you state, saves the pledge for an organizer to approve, then counts it on the donor wall. It also has a "where the money goes" budget panel, suggested-amount tiers, a photo gallery, and a share section with a real copy-link button and pre-filled X / Facebook / email links. `prompt.md` is the copy-paste prompt that recreates the site from a few answers and publishes it live to Spacefast.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each pledge in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV. Entries stay hidden until you choose **Show on the wall**.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```

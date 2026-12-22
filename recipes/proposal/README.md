# Proposal for Acme Co.

[Open the live site](https://proposal.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fproposal) or [start from the prompt](./prompt.md).

A client proposal page from a fictional studio, **Meridian & Co.**, for **Acme Co.**, built as a small static Astro project and laid out like a paper agreement. It opens as a letter, then puts three options side by side. A red pen circles the price you choose, and the agreement at the end fills in the option, the total and the three payments. The client types their name on one signature line. Once the acceptance is saved it is stamped "Accepted" with a reference number, and it stays that way after a refresh. The page prints on A4.

The prices live in [`site/sp/tiers.ts`](site/sp/tiers.ts), which the page and the server both read, so the price saved is the price in that file and not one sent by the browser. If you change a price while a client has the page open, their signature is refused until they reload. The browser keeps only the ID of the signature it sent. The page asks the server what was signed when the client reopens it in the same browser, or tries again after a lost confirmation, even once the proposal has expired. This needs browser storage that is allowed and not full. A signed page keeps the price, payments and dates it was signed with. If you change the scope or terms, give the proposal a new number so the client signs again. Everything else is in `site/src/data/proposal.ts`. The example is always dated today. For a real proposal set `sentOn` in that file: once `validDays` have passed, the page shows who to email instead of the form. The page is marked `noindex`. Set a Space password so only your client can open it.

## Build

```bash
cd site
bun install
bun run build      # builds the pages and copies in the server code
```

The copy-paste prompt that reproduces this site (personalized by your own answers) lives in
[`prompt.md`](./prompt.md).

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each signed proposal in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npm install
npm run build
npx --yes spacefast@0.19.0 publish dist --wait
```

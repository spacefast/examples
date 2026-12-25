# Tideline

[Open the live site](https://saas.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fsaas) or [start from the prompt](./prompt.md).

A landing page for *Tideline*, a fictional issue tracker for product and engineering teams.
The main picture is the product itself: a **working issue list** you can drive with `J`, `K`,
`S`, `P` and `/`, or with a mouse or finger. Finished issues sit below a tide line that rises
as you close more of them. Nothing you change in the list is saved.

Below it are the features, with a cycle burndown and a quarter roadmap drawn from numbers in
the data file, then plans, an FAQ and an early-access signup that saves for real. It is a
static Astro project in Instrument Sans, light with one blue. Copy and numbers live in
`site/src/data/site.ts`, and the list is `site/src/components/IssueList.astro`.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each signup in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npm install
npm run build
npx --yes spacefast@0.19.0 publish dist --wait
```

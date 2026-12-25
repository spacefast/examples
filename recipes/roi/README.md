# Beacon ROI calculator

[Open the live site](https://roi.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Froi) or [start from the prompt](./prompt.md).

A B2B savings calculator for a fictional support tool, *Beacon*, built as a no-build-step
vanilla-JS app. The first screen is one sentence with three numbers you can change: agents,
monthly spend and tickets. It ends in a violet field that holds the answer, along with monthly
savings, hours reclaimed, payback and return. If the fee is higher than the saving, it says so,
and the sum, chart and form show the same loss as a negative number.

Below it, the whole calculation is written out as a sum with your numbers, next to two small
charts. The form at the end saves a request together with the estimate. White page, Onest, and
violet for the answer.

The model is three constants at the top of `app.js`: 42% of tickets resolved automatically,
9 minutes per ticket, and $49 per agent each month.

## Files

- `site/public/index.html`: the page
- `site/public/assets/styles.css`: styles
- `site/public/assets/app.js`: the model, the sentence, the charts and the lead form
- `prompt.md`: the build-it-yourself prompt
- `meta.json`: gallery metadata

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each report request in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```

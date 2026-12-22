# Lumen Analytics: FY2025 Revenue Review

[Open the live site](https://revenue-review.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Frevenue-review) or [start from the prompt](./prompt.md).

A year-end revenue review for a fictional analytics company, laid out like a
board paper. The ARR bridge fills the first screen as a ledger, with each bar in
its own row. Choosing a quarter moves the bridge along a fixed axis to where that
quarter happened and marks the same months in the MRR table below.

After the bridge come the executive summary, monthly MRR movement, cohort
retention, revenue mix by plan or segment, churn reasons, accounts at risk, and a
base, bull or bear forecast.

The figures are illustrative and add up: months to quarters, quarters to the
year. Each forecast is worked out from its net retention and new ARR growth. `site/src/data.js` holds them with checks that warn in development. It is a
Vite and React app with no chart library: `npm install && npm run build` in
`site/`. See `prompt.md` to build your own.

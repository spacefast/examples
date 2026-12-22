# Brightside Coffee: Growth dashboard

[Open the live site](https://brightside-growth-dashboard.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fbrightside-growth-dashboard) or [start from the prompt](./prompt.md).

A growth dashboard for the office TV of a fictional coffee subscription company.
The first screen is one number, as wide as the screen, with its last 30 days
behind it. Five buttons underneath choose which number is on the wall: revenue
today, revenue this month against the goal, orders, average order or conversion
rate. The choice is kept in the URL, so `?metric=orders` can stay open on its
own screen.

Below that are traffic by source, top products, marketing channels and email
signups as plain tables and bars. The numbers refresh every 8 seconds from a
small seeded data model in `site/app.js`; replace `buildHistory()` and
`takeOrders()` with your own API. Static HTML, CSS and JavaScript with inline
SVG charts and no build step. Built from `prompt.md`; `meta.json` has the live
link.

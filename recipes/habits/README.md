# Tally

[Open the live site](https://habits.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fhabits) or [start from the prompt](./prompt.md).

A habit tracker that draws the past year as one winding ribbon. Each habit is a
strand of ink along it: days in a row make one unbroken run, and a missed day is a
gap. Today's habits sit above it as full-width bars that fill with ink when done.

Select any day on the ribbon to see and change it. Each habit shows its current
streak, longest streak and 30-day rate, and opens to its own ribbon and a month
calendar. A streak counts today once you check it, and stays alive from yesterday
until then. Everything is saved in `localStorage`. The first visit starts with a
sample year.

`prompt.md` is the prompt that builds it. The live link is in `meta.json`.

## Files

- `site/src/App.jsx`: habits, the chosen day, and saving.
- `site/src/lib/useToday.js`: moves an open page to the new day at midnight.
- `site/src/lib/ribbon.js`: the shape of the ribbon.
- `site/src/components/Ribbon.jsx`: draws it and handles pointer and keyboard.
- `site/src/lib/stats.js`: streaks and rates.
- `site/src/styles.css`: inks for both themes and layout.

## Run it locally

```bash
cd site
bun install
bun run dev
```

`bun run build` writes the static files to `site/dist/`.

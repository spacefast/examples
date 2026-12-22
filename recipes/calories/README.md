# Plateful

[Open the live site](https://calories.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fcalories) or [start from the prompt](./prompt.md).

A food diary drawn as a plate. Each food you log becomes a slice as wide as its
share of the day's calorie goal, coloured by meal, so the empty part of the plate is
what you have left. Below it are the calories remaining and protein, carbs and fat
against target.

You can log from a quick-add list or a form with servings, remove an item and undo
it, move between days, change the goals, and open any of the last seven days from a
row of small plates. It is plain HTML, CSS and JavaScript with no build step.
Everything is saved in `localStorage`. The sample diary belongs to Maya Okafor.

`prompt.md` is the prompt that builds your own version and publishes it.

## Files

- `site/index.html`: plate, diary, quick add, week, and the two dialogs.
- `site/styles.css`: meal colours, tiled wall and layout.
- `site/app.js`: sample data, saving, the plate drawing and all controls.

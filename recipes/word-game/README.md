# Lexicle

[Open the live site](https://word-game.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fword-game) or [start from the prompt](./prompt.md).

A daily five-letter word game. You write in one huge row just above the keyboard, and
finished guesses shrink and stack over it. A blue square marks the right letter in the
right spot, an orange circle the right letter in a different spot, so color is never the
only clue.

The word comes from the date, so everyone gets the same one. When the round ends the
keyboard gives way to the answer, a countdown and a shareable grid. Practice words don't
count toward stats. The board, stats and theme are saved in `localStorage`.

It is plain HTML, CSS and JavaScript with no build step.

`prompt.md` is the prompt that builds it and publishes it to Spacefast.

## Files

- `site/index.html`: board, keyboard, result, how to play and stats.
- `site/style.css`: colors, shapes and layout.
- `site/app.js`: daily word, scoring, saving and input.
- `site/words.js`: the answers and the other accepted guesses.

# Prism Breaker

[Open the live site](https://game.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fgame) or [start from the prompt](./prompt.md).

A brick-breaker in a dark room. The ball is the only lamp: its light is white up
close and splits into a spectrum by distance where it lands on bricks and walls.
Every paddle hit sends a ring of light up the wall. Bricks show one bar for each hit
they still need.

There are five levels, three lives and five power-ups. Play with the keyboard, a
mouse, a finger or the on-screen buttons. The best score is saved in `localStorage`.
It is one canvas and plain JavaScript, with no build step and no asset files.

`prompt.md` is the prompt that builds it and publishes it to Spacefast.

## Files

- `site/index.html`: score line, field, end screens, touch buttons, how to play.
- `site/styles.css`: type and layout around the canvas.
- `site/game.js`: levels, play, light and input.
- `site/audio.js`: sounds made with Web Audio.

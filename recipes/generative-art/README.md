# Driftfield

[Open the live site](https://generative-art.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fgenerative-art) or [start from the prompt](./prompt.md).

A flow-field drawing tool. Hundreds of lines follow a Perlin-noise field and pile up
into bands of color across the whole window. The page draws a few hundred steps before
it shows anything, so it opens on a drawing.

A thin bar holds the seed, New seed, Pause, Clear, Save PNG and Controls, and slides
away when nobody is using it. The controls set palette, backdrop, density, speed,
stroke, scale and auto-evolve. The seed also decides where every line starts, so the
same seed, settings and window size give the same drawing. It sits in the address, so a
link shares it. Settings are saved in `localStorage`.

It is plain HTML, CSS and JavaScript with no build step.

`prompt.md` is the prompt that builds your own version and publishes it.

## Files

- `site/index.html`: canvas, bar and controls.
- `site/styles.css`: the three backdrops and layout.
- `site/field.js`: seeded random numbers, noise and seed codes.
- `site/app.js`: drawing, settings, seeds and input.

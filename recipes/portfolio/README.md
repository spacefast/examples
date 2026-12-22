# Avery Chen's Room: Explorable Portfolio

[Open the live site](https://portfolio.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fportfolio) or [start from the prompt](./prompt.md).

A developer portfolio you walk around in. It opens straight into a pixel-art room at night: use the arrow keys, tap the floor, or hold the on-screen buttons to move, then open the desk for projects, the bookshelf for the about text, the poster for the resume and the mailbox for contact. The floor lamp switches off and on. The bar at the top opens the same four panels without walking, so nothing depends on playing.

Everything is one self-contained `site/index.html` with no build step, no framework and no image files. The furniture, the avatar and the cat are drawn in code on a 320 by 200 pixel canvas that is scaled by whole numbers, and the light is a dithered layer multiplied over the scene. The panels are ordinary HTML dialogs; edit the words there.

# 1428 Vista Del Mar

[Open the live site](https://listing.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Flisting) or [start from the prompt](./prompt.md).

A single-property site for a fictional $4.295M home in La Jolla, built as a minimal Vite + React app. The floor plan is the navigation: pick a level, tap a room, and its photograph fills the space beside the plan at its own shape, never cropped. Rooms without a photo say so and show the nearest one. The photo opens full screen, with arrow keys to move between rooms. Below that are the highlights, a facts table, a live payment estimate, neighborhood distances and a tour request form that saves to a private inbox.

All content lives in `site/src/data.js`: the photos, and each level as a list of rooms with their coordinates, doors and windows. `site/src/components/House.jsx` draws the plan as SVG with a real button over each room, and `Furniture.jsx` holds the line drawings inside the rooms.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each tour request in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npm install
npm run build
npx --yes spacefast@0.19.0 publish dist --wait
```

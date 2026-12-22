# Coffee Flight

[Open the live site](https://coffee-flight.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fcoffee-flight).

Run a blind coffee tasting at one table. Spacefast serves each flight at its
own address. The host sets up the cups, then hands the same device to the
taster. The browser keeps the notes and scores.

## Try a flight

Use Node.js 24 and run these commands from this directory.

```sh
npm ci
npm run dev
```

1. Enter two coffees and choose two pours for the first. Select **Make cup
   codes**. Write each code on a cup, then pour according to the host key.
2. Select **Start blind tasting**. Hand over the device. Refresh the page to
   see the same three codes without the names.
3. Record what you taste. Score each cup from 0 to 5 or choose **Skip**.
   **Lock scores** freezes your notes and ratings. You can still print a
   blind sheet before revealing the coffees.
4. Choose **Reveal coffees** and print the results. Each average is the sum
   of scores for one coffee divided by its number of scored pours. A zero
   counts. Skipped pours stay on the sheet and do not enter the average.

Follow **Coffee Flight** at the top to reopen past flights. A bookmark works
in the browser and origin where you created it. The blind view hides names
from the taster, but anyone with access to browser storage can read the key.
Clearing site data loses your flights. Print any results you want to keep.

## Follow the Spacefast integration

[The Space configuration](spacefast.config.ts) names the project.
[The Vite plugin](vite.config.js) applies a single-page app rewrite only to
`/flight/*`. It serves the app at that address during development and writes
the same rule to `dist/_redirects` during the build. When a visitor reloads,
[the app](src/main.jsx) reads the flight ID from the URL and opens the
matching entry in local storage. [The tasting rules](src/flight.js) keep
the cup codes and scoring separate from the UI.

To verify the tasting rules and package the app locally, run

```sh
npm test
npx --yes spacefast@0.17.0 check
npx --yes spacefast@0.17.0 build
```

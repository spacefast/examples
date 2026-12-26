# Relay energy dashboard

Compare energy use across eight depots, share a filtered URL and inspect daily readings.
The dashboard uses public sample data. It runs in the browser without a backend.

## Start a project

Copy this folder into its own project. Use Node.js 24, pnpm 10 or later, Bun 1.5.0 and the Spacefast CLI.

```sh
pnpm install
sf dev
```

Choose **Beacon**, select **7d** and open **Explore daily readings**.
The balance should be **+227 kWh**. Reload to keep the filters or use Back to undo a change.

The direct Vite dev script supports the local Edit button on versions of the CLI
that include React source editing. You can also run `pnpm dev` without Spacefast.
Change the heading in `src/main.tsx` and the sample readings in `src/readings.ts`.
Everything imported by this app can be read by visitors. Keep credentials and
protected data on the server.

## Build and preview

```sh
sf check
sf build --skip-install
sf publish --target preview
```

The build script checks TypeScript and asks Bun to compile `index.html`.
The HTML entry loads the app, React and the readings. Opening daily readings
loads `src/Trend.tsx` on demand. A change to that view can reuse the React and
readings files. Every build replaces the generated `dist` directory.

For projects that need Vite plugins in production, use the `build:vite` command
as the package’s `build` script instead. Keep relative asset URLs for subdirectories.

## Check both builds

```sh
pnpm test
pnpm exec playwright install chromium
pnpm run build
node tests/browser.mjs
pnpm run build:vite
node tests/browser.mjs
```

The browser checks use the built files offline under a nested URL. They cover
filters, history, keyboard selection and recovery when the daily view fails to load.

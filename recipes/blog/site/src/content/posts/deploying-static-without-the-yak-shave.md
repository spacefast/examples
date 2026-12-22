---
title: Deploying a static site in one command
description: A static site is a folder of files. Keep the build reproducible and ship the built directory directly.
pubDate: 2026-04-30
tags: ['devops', 'static', 'code']
---

The first website I put online went up over FTP from a school computer. Dragging
a folder made it live. Twenty years later I watched a colleague spend an
afternoon wiring dashboards and YAML pipelines just to host a three-page static
site.

Static output is just a directory of HTML, CSS, and JavaScript. Keeping the
deploy path that simple saves hours.

## Why static output stays reliable

- **Flat load profile:** serving files from disk or a CDN handles traffic spikes
  without an application server to fall over.
- **Edge caching by default:** any CDN knows how to cache static assets.
- **Small attack surface:** there is no database or runtime to patch.
- **Long shelf life:** plain files keep working years later without runtime
  upgrades.

## Make the build reproducible

Pin your dependencies and keep the build contract to one command that writes
`./dist`.

```jsonc
// package.json: "build" produces ./dist.
{
  "scripts": {
    "build": "astro build",
    "preview": "astro preview"
  }
}
```

```bash
# Verify a clean production build locally before publishing.
rm -rf node_modules dist
npm ci          # install from lockfile
npm run build   # writes ./dist
npx serve dist  # check locally
```

## Publish the folder

Once `./dist` looks right locally, check and publish that exact folder with the
Spacefast CLI.

```bash
npx --yes spacefast@0.17.0 check dist
npx --yes spacefast@0.17.0 publish dist --prebuilt --wait
```

The `--prebuilt` flag uploads the built directory as-is. Keep `.spacefast/` out
of version control and treat any claim link as private. To update the same
Space, rebuild and run the publish command again from the same directory.

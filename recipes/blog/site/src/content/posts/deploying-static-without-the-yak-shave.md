---
title: Deploying a Static Site Without the Yak Shave
description: A static site is just files. Somewhere along the way we wrapped that simple truth in dashboards, YAML, and three hours of configuration. Here's how to get back to one command.
pubDate: 2026-04-30
tags: ['devops', 'static', 'code']
---

The first website I ever put online, I uploaded over FTP from a school computer.
It was live in the time it took to drag a folder. No account onboarding, no
build matrix, no region selection, no "connect your repository to continue."

Twenty years later I watched a junior dev spend an entire afternoon trying to
deploy a three-page marketing site, defeated not by the code but by the
*ceremony* around shipping it. We've added a lot of yak between the developer
and the URL.

A static site is the easiest thing on earth to host. It's a folder. Let's keep
it that way.

## What "static" actually buys you

When your output is plain HTML, CSS, and a little JS, you get properties that
expensive infrastructure spends a lot of effort trying to imitate:

- **It can't fall over under load.** There's no server to crash — just a file
  being handed out, the same way a thousand times or a million.
- **It's cacheable to the edge by default.** Every CDN on earth already knows
  how to serve a file fast.
- **It has almost no attack surface.** No database, no runtime, no dependency
  you forgot to patch at 2am.
- **It will still work in five years.** Files don't have a version that ages
  out from under you.

The whole job is: turn a project into a folder, then put the folder somewhere.

## Make the build boring and reproducible

The deploy should never depend on what happens to be installed on your laptop.
Pin it, script it, and write down the one command.

```jsonc
// package.json — the contract is "build produces ./dist".
{
  "scripts": {
    "build": "astro build",
    "preview": "astro preview"
  }
}
```

```bash
# Reproduce the exact production build locally before you ship.
# If it works here with a clean install, it works anywhere.
rm -rf node_modules dist
npm ci          # respects the lockfile; no surprise upgrades
npm run build   # → ./dist
npx serve dist  # eyeball it on localhost first
```

If those four lines produce the site you want, you're done deciding *what* to
ship. Now you just need somewhere to put it.

## Publish the folder

The Spacefast CLI can check the same folder you just previewed.

```bash
npx --yes spacefast@0.17.0 check dist
npx --yes spacefast@0.17.0 publish dist --prebuilt --wait
```

The `--prebuilt` flag tells Spacefast the folder is ready to serve. Keep
the local `.spacefast/` directory out of version control and any claim link
private. To update the same Space, rebuild and run the publish command again
from the same directory.

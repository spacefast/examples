---
title: The web used to be lighter
description: A median web page now weighs more than the first install of Photoshop. Here is what I cut on a recent product page.
pubDate: 2026-06-18
tags: ['essays', 'performance', 'web']
---

Last week I opened a bookmark from 2009: a personal site with two essays and a
photo of the author's dog. It rendered before my finger left the trackpad. Total
transfer size was 180 KB.

Right after that I opened a page I shipped at work. Three seconds of grey
skeleton boxes while 2.1 MB of JavaScript decided what to draw. Eleven times the
weight for less text.

The defaults got heavier and we stopped noticing.

## Weight adds up on the reader's phone

The median page weight has roughly doubled every few years, mostly in script.
Each dependency looks defensible on its own: a date picker in one PR, an
analytics bundle in another. A reader on a five-year-old phone over train Wi-Fi
pays the total, not the PR diff.

A kilobyte of JavaScript also costs more than a kilobyte of image. An image
decodes and draws. Script has to download, parse, compile, and execute on the
main thread before the page responds to a tap.

## What I cut last quarter

I spent two days deleting dependencies from a production app. First I wrote down
the starting bundle size so I could tell if anything actually moved.

```bash
# Open DevTools -> Network, hard-reload, and read "transferred".
# From CI, inspect what is inside the bundle:

npx source-map-explorer dist/assets/*.js
```

Next I replaced single-function library imports with local helpers.

```js
// Before: pulling the whole library for one helper.
import _ from 'lodash';
const slug = _.kebabCase(title);

// After: eight lines instead of 70 KB.
const kebabCase = (s) =>
  s
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();

const slug = kebabCase(title);
```

Then I stopped loading below-the-fold widgets on initial paint. If 80% of
readers never scroll down to comments, there is no reason to ship that script on
page load.

```js
// Load the comment widget when it approaches the viewport.
const slot = document.querySelector('#comments');

const io = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    import('./comments.js').then((m) => m.mount(slot));
    io.disconnect();
  }
});

io.observe(slot);
```

I am not nostalgic for 2009. I use CSS Grid and `prefers-reduced-motion` every
week. I just think a fast page comes from measuring transfer size early and
refusing to ship code the reader did not ask for.

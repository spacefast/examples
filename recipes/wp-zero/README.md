# Broadsheet

[Open the live site](https://wp-zero.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fwp-zero) or [start from the prompt](./prompt.md).

A magazine whose articles come from WordPress when the site is built. Every page is a
flat HTML file you can read without JavaScript. The lead story is a cover in a color taken
from its own photo. Two things are live: emoji reactions, which are stamped on the cover
while other people react, and a search box answered by the server.

The pages and the server code publish together as one Space. For WordPress without the
live parts, see [`wp-astro`](../wp-astro/).

## Run it

You need [Bun](https://bun.sh) and Node.js 24.

```sh
cd site
bun install
bun run build      # reads WordPress, writes dist/
bun run preview    # serves dist/ and its server code
```

Open <http://localhost:4173/index.html>. The local server only answers literal file names,
so add `.html` to article addresses too, as in `/posts/some-article.html`. A published Space
serves `/` and `/posts/some-article`. Open an article in two browsers and react in one of
them. The other catches up within a few seconds.

Publish `dist/`:

```sh
npx --yes spacefast@0.19.0 check dist
npx --yes spacefast@0.19.0 publish dist --wait
```

## Use your own WordPress

The site address, publication name, cover color for articles without a photo, and number of posts are in
[`site/tools/config.ts`](site/tools/config.ts). To try another source for one build:

```sh
WORDPRESS_URL=https://example.com bun run build
```

The address must use HTTPS. If WordPress can't be reached or has no public posts, the build
stops with an error and leaves the last `dist/` as it was. New posts appear after the next
build and publish.

## How it works

```
bun run build                              on the published site
─────────────                              ────────────────────
WordPress ─▶ sanitized articles ─▶ dist/index.html, dist/posts/*.html   static files
                                └▶ dist/sp/articles.ts ─▶ searchArticles
                                                       └▶ react, articleReactions
```

- [`tools/wordpress.ts`](site/tools/wordpress.ts) fetches the posts and cleans them.
  Scripts, inline styles, forms and event handlers are removed. Embeds stay for a short
  list of video sites. Others become a link.
- [`sp/search.ts`](site/sp/search.ts) searches the index from the build. It never calls
  WordPress, and the browser downloads up to eight results instead of every article.
- [`sp/reactions.ts`](site/sp/reactions.ts) keeps one row per reader, emoji and article in
  a private table. The browser sends the state it wants, on or off, so repeating a request
  after a lost response changes nothing. Each address can react 30 times a minute.
- [`client/reactions.ts`](site/client/reactions.ts) subscribes to a public row that holds
  only a random stamp per article. The client
  checks it every few seconds and reads the counts again when it changes.
- [`assets/cover.js`](site/assets/cover.js) reads a tiny copy of the cover photo and sets
  the page color from it. The cover stays black if the image host doesn't allow that.

**Who is a reader?** The browser makes a random key, keeps it in local storage and sends it
with its own requests. The server stores a hash that differs from article to article and
never sends the key or the hash back. Clearing browser data or switching browsers makes a
new reader, so treat the counts as applause, not votes.

## Test it

```sh
bun run test        # cleaning, rendering and search ranking, also part of every build
bun run check       # types, after a build
bun run test:app    # against a running `bun run preview`
```

`test:app` uses up the local rate limit, so wait a minute before running it again.
After changing a table or an action, run `bun run build` and `bun run generate` to update
the browser client's types in `client/_generated/`, then build again. `generate` needs a
full checkout of this repository.

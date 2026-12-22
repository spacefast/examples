# The Reading Room, React with WordPress

[Open the live site](https://wp-react.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fwp-react) or [start from the prompt](./prompt.md).

Use the Spacefast WordPress SDK to read a public WordPress site in the
browser. A reading queue sits on the left and the open story on the right, one at
a time on phones. Readers can search the archive, page through results, open a
story by URL and switch between light and dark themes. Each row shows how long a
story takes and how far the reader got. New posts appear on refresh.

## Try it locally

Use Node.js 24. From this directory run

```sh
cd site
npm ci
npm run dev
```

Open the local address. Choose **Older**, then search for a word to return to
the first page of results. Open a story and reload its `#/post/:id` URL.
If the source is offline, choose **Try again** once it recovers.

## Connect your publication

Set `API_BASE` in [the settings](site/src/config.js) to a public HTTPS
WordPress site or REST root. The default is [WordPress.org News](https://wordpress.org/news/).
The site must allow cross-origin reads and expose the `X-WP-TotalPages`
header for pagination. If that header is unavailable, the reader displays a
single page. Keep secrets out of the browser bundle.

[The reader](site/src/api.js) passes the URL directly to
`createWordPressClient` from `@spacefast/wordpress`. It calls `posts.list`
with the search term, page and page size. The pager uses
`pagination.totalPages`. For one story it calls `posts.get` and handles a
missing post separately. Both calls request embedded media and authors,
and pass the abort signal from [the React hook](site/src/hooks.js).
DOMPurify cleans the article HTML before React renders it.

## Test and build

From `site/` run

```sh
npm test
npm run build
npm run preview
```

Tests use local responses with the real SDK. Vite copies
[the fallback rule](site/public/_redirects) into `dist/`. Use that directory as the static output on Spacefast.

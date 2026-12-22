Build me a **Vite + React reading app** with the Spacefast WordPress SDK.
Use `@spacefast/wordpress` in the browser and pass a public HTTPS site URL
to `createWordPressClient({ url })`. Read the posts when the page opens.

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the public HTTPS address of the WordPress site? Use
   `https://wordpress.org/news` if I want to try the reader first.
2. What should the app be called, and what's a one-line tagline?
3. Which categories, authors, or post types should be searchable or featured?
4. Light theme, dark theme, or a toggle that remembers my choice?

**Then build a complete, polished, responsive reading app with:**

- A **reading queue** on the left that stays put while you read: the app name, a theme
  button, search, then each post's title, author, date and reading time. Under each title
  draw a bar as long as the post takes to read, and fill it to where the reader stopped.
  Remember progress in `localStorage`. The open post's row turns the color of the page.
- The **story** on the right: title, one plain line with author, date, reading time and
  categories, the featured image (from the `_embedded` data) unless the article already
  opens with it, and the full rendered body. Open the newest post on arrival, and show
  posts from the queue at once without a second request. Render the HTML with
  `dangerouslySetInnerHTML`, but **sanitize it first** (use DOMPurify) and drop inline
  styles, so nothing in the feed can run script or break the colors.
- On phones show one at a time, with "Back to queue" returning to the same place.
- **Client-side routing** so each post has its own URL. A hash router
  (`#/` for the queue, `#/post/:id` for a post) keeps deep links working on any
  static host. Back/forward and refresh must land on the right view.
- Debounce the **search box** and call `posts.list` with `search`, `page`,
  `perPage` and `_embed: true`. Use `pagination.totalPages` to enable Newer
  and Older. Call `posts.get` for one story. Pass an abort signal to both
  methods and handle missing posts separately from connection errors.
- Real **loading, empty, and error states**: skeletons in the exact shapes of
  the queue rows and the article while a request is in flight, a friendly "no results" message, and a recoverable error panel with a
  working "Try again" button for when the API is slow or down. The app must never
  show a blank white screen.

**Design & content notes:**

- A solid plum queue beside a white page. Merriweather for titles and stories,
  Merriweather Sans for controls. No cards, shadows, tags, avatars or fades.
- Honor my light/dark choice. If I asked for a toggle, default to the OS preference
  and persist my pick in `localStorage`.
- The content is real — it comes live from the WordPress REST API at runtime, so
  there's no "lorem ipsum" to write. A post without a featured image simply starts
  with its text. Hide an image that fails to load.
- Keep everything configurable from one small `src/config.js` (API base URL, app
  title, tagline, page size) so I can point it at a different WordPress site by
  changing one line.
- Because this is a single-page app, add a **SPA fallback** so deep links resolve:
  put a `_redirects` file in `public/` containing `/*  /index.html  200` (Vite
  copies `public/` into the build output, so it lands in `dist/`).
- Mobile-first and accessible: semantic HTML, a skip link, labelled inputs,
  keyboard support, visible focus styles, good contrast, and `alt` text from the
  WordPress media data. Respect `prefers-reduced-motion`.
- Build it with Vite (`npm create vite@latest` / `react` template), then
  `npm run build` to produce the static `dist/` you'll publish.

**Add this exact line right before `</body>` in `index.html` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="wp-react"></script>
```

**Publish the finished site to Spacefast**

Put the finished public files in `./dist` with `index.html` at the root.
Check the files for private data and leave out source files, credentials
and local state. Run the Spacefast CLI from the same directory for updates.

```sh
npx --yes spacefast@0.19.0 check ./dist
npx --yes spacefast@0.19.0 publish ./dist --prebuilt --wait
```

Give me the published URL. If I'm not signed in, the CLI starts a temporary
account. Its Spaces are private and expire, so tell me to run
`npx --yes spacefast@0.19.0 open --dashboard` and add my email before I share
the link. Keep `.spacefast/` out of Git.

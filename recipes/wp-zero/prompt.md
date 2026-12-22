Build me a **magazine whose articles come from WordPress**. Read the posts when the site is
built and render them to static HTML pages. Add two live parts with a little server code:
**emoji reactions on every article** that update while other people react, and **search that
runs on the server**. The pages and the server code publish together as one Space.

**Before you build, ask me these questions in one message and wait for my answers. If I
skip anything, choose a sensible default and tell me what you chose:**

1. Which WordPress site should the articles come from? Any public HTTPS site URL or
   `/wp-json` REST root works. Default to `https://wordpress.org/news`.
2. What should the publication be called?
3. What color should a cover be when its article has no photo (a hex like `#a8321f`)?

**At build time, turn WordPress into pages:**

- Read posts with `createWordPressClient({ url })` from `@spacefast/wordpress`, then
  `posts.list({ perPage: 18, orderBy: "date", _embed: true })`. `_embed` returns the author,
  featured image and categories in the same request.
- If WordPress can't be reached or returns no posts, stop with a clear error and keep the
  last build. Never publish an empty magazine.
- Clean the fields once. Titles carry HTML entities, excerpts carry markup, and a post may
  have no featured image.
- Sanitize the article HTML with an allowlist. Remove scripts, inline styles, forms, event
  handlers and `javascript:` links. Keep embeds only from video sites you name, and turn
  others into a link. Check the slug before using it as a file name.
- Render an index and one page per post at `/posts/<slug>`. Handle what a real editor
  ships: lazy images with captions, responsive embeds, quotes, tables that scroll on a
  phone, and code blocks that stay in the column.
- Write a search index with every post's slug, title, excerpt, categories and plain text
  as a TypeScript module in `sp/`, so the server can search it.

**On the server, in `sp/`:**

- Add an `app` to `spacefast.config.ts`.
- `searchArticles`: a public query over the build's index. Every word has to appear, and a
  title match ranks first. Return nothing for an empty or one-letter search, limit the query
  length and the number of results, and never call WordPress.
- `reactions`: a private table with a unique index on article, emoji and reader. One
  person can use each emoji once per article and press it again to take it back.
- `react`: a public, rate-limited mutation that takes the state the reader wants (on or
  off), so sending it twice changes nothing. Refuse articles and emoji that aren't on
  the site.
- `articleReactions`: a public query that returns each emoji's count and whether this
  reader pressed it.
- Nobody signs in. Let the browser keep a random key in local storage and send it with its
  own requests. Store only a hash of the key and the article, and never return either one.
- For live updates, keep a public table with one random stamp per article and change it with
  each reaction. Subscribe to it with `createClient` from `spacepress/client` and read the
  counts again when it changes. [The React frontend
  guide](https://spacefast.com/docs/guides/react-frontend) shows how to generate the client.

**In the browser:**

- Call the actions at `/wp-json/spacepress/v1/actions/<name>`.
- If a reaction fails, say so and show the count the server has. Don't add one
  in the browser and hope.
- Ignore a slow search response once the reader has typed something newer.
- Every article must be readable with JavaScript off.

**Design & content notes:**

- The index opens with a **magazine cover**: the name across the full width, the lead
  story's photo overlapping it, and the headline and reaction buttons on a solid color
  taken from that photo in the browser. Pick white or black text by contrast. Start in
  black ink, and stay there if the photo can't be read.
- **Reactions are stamped on the photo**, up to six of each emoji, and arrive while
  others react. Taking one back removes its stamp.
- Below the cover, stories with a photo run in a wide column and stories without one in a
  narrow column. Never draw a placeholder. No cards, tags or avatars.
- Each article opens with its own smaller cover and ends with a back cover that holds the
  reactions. Leave out the article's first picture when the cover already shows it.
- Abril Fatface for the name and headlines, PT Serif for text, and black on white inside.
- Responsive and accessible: semantic landmarks, a labeled search input, visible focus
  rings, `aria-pressed` on the reaction buttons, a live region for the totals, and no
  sideways scrolling at 320 px.
- The images and words are real and come from WordPress. Never invent post content.

**Test it before you publish**

- `npx --yes spacefast@0.19.0 dev` serves the pages from `public/` next to `sp/` and
  `spacefast.config.ts`. It only answers literal file names, so open `/index.html` and
  `/posts/<slug>.html` there.
- Open one article in two separate browser profiles. React in one and watch the count move
  in the other. Take it back and check both again.
- Block the response to a reaction after the server has saved it, then try again. It must
  count once.
- Search for a real headline, a word that isn't there, and `<script>`.
- Point the build at an address that doesn't exist and check that it fails.

**Add this exact line right before `</body>` on every page so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="wp-zero"></script>
```

**Publish the finished site to Spacefast**

Build the pages into `./dist` with `index.html` at the root, and copy `sp/` and
`spacefast.config.ts` beside them. Publish `./dist`, so the pages and the server code go
live together. Check the files for private data and leave out credentials and local state.

```sh
npx --yes spacefast@0.19.0 check ./dist
npx --yes spacefast@0.19.0 publish ./dist --wait
```

Give me the published URL. If I'm not signed in, the CLI starts a temporary
account. Its Spaces are private and expire, so tell me to run
`npx --yes spacefast@0.19.0 open --dashboard` and add my email before I share
the link. Keep `.spacefast/` out of Git.

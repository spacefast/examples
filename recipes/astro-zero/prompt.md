Build me a small, beautiful **blog in Astro** where every post has **live comments
and emoji reactions**, published as one Spacefast Space.

**Before you build, ask me these questions in one message and wait for my answers.
If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the blog called, and what's it about?
2. What are the first three or four posts? Titles are enough. You'll write them.
3. Warm and editorial, or cool and technical?

**Then build a complete, polished, responsive site with:**

- An Astro site with static output and the posts as a Markdown content collection.
  An index page lists the posts, and each post has its own page.
- Beside each post, a real margin with four emoji reactions and their counts, a comment
  form with an optional name, and the notes readers left, newest first. On a phone the
  margin follows the post. Nobody signs up to join in.
- The index uses the same margin: the newest note on each post sits beside its title.
- A Preact island for the comments, mounted with `client:only="preact"`. The posts
  stay readable without JavaScript.
- `@spacefast/astro` in `astro.config.mjs`, with at least one redirect and a couple of
  response headers.

**Design & content notes:**

- One black rule runs the full height of every page. The post is on its left, readers are
  on its right, and each note is tied to the rule by a short stroke. Date and tags sit at
  the far left. No cards, no rounded boxes, no small labels above headings.
- White page and near-black ink. Highlighter yellow is the only color, and it only marks
  what this reader did: their own notes and reactions. Literata for posts and notes,
  Instrument Sans for controls, and a dark mode that follows the system.
- Write the posts. Real paragraphs with a point of view, 500–800 words each,
  never "lorem ipsum" and never an outline pretending to be an essay.
- The margin keeps its shape while it loads: the reactions and form show at once, and
  placeholder lines stand in for notes. Give it visible focus states, labeled inputs, and
  honest empty and error states.
- Keep it accessible (semantic HTML, real labels, keyboard support, good
  contrast) and responsive down to 320px.

**Save every comment and reaction for real**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define private tables for comments
  and reactions, a public query that returns one post's thread, and public mutations
  that validate the fields and limit repeat calls. Only accept posts that exist.
- Save one comment per submission ID, so a retry after a lost response doesn't post
  twice. On an error, keep what the reader typed and say what went wrong.
- Let each reader hold each emoji once per post, with a unique index. The browser keeps
  a random key for the reader. Store only a hash of it with the post, and return
  "mine" as true or false. Never return the key or the hash.
- For live updates, keep a public table with one row per post that holds only a changing
  stamp. Subscribe to that row with `createClient` from `spacepress/client` (version
  1.0.1) and read the thread again when it changes.
- Show comments as plain text. Give me an editor-only `/moderate` page where I can hide,
  show or delete any comment.
- Test it with `npx --yes spacefast@0.19.0 dev`. Comment in one browser and watch it
  appear in another without a reload. Check that a signed-out visitor can't call the
  hide or delete mutation.

**Add this exact line right before `</body>` on every page so the site carries
its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="astro-zero"></script>
```

**Publish the finished site to Spacefast**

Build the pages into `./dist/public`, then copy `sp/` and `spacefast.config.ts` into `./dist`.
Publish `./dist`, so the pages and the server code go live together.
Check the files for private data and leave out credentials and local state.

```sh
npx --yes spacefast@0.19.0 check ./dist
npx --yes spacefast@0.19.0 publish ./dist --wait
```

Give me the published URL. If I'm not signed in, the CLI starts a temporary
account. Its Spaces are private and expire, so tell me to run
`npx --yes spacefast@0.19.0 open --dashboard` and add my email before I share
the link. Keep `.spacefast/` out of Git.

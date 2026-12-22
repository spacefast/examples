Build me a **weeknight recipe blog with a filterable recipe index and printable, scalable recipe pages** as a **Vite + React app** (keep dependencies minimal — just React; no UI kit).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's your name and the blog's name?
2. What cuisine or style is the focus (e.g. Mediterranean weeknight, baking, one-pot)?
3. Give me 3–5 starter recipes, including one signature dish, with ingredients and steps.
4. Which dietary tags should the filters support (e.g. vegetarian, gluten-free, 30-minute)?

**Then build a complete, polished, responsive site with:**

- **Home**: this week's recipe with its **working ingredient list** beside the picture. The
  list scales with the servings and checks off on the home page too. Below it, the latest
  recipes as rows: picture, title, one line, total minutes.
- **Recipe index**: the same rows, with a live search box (matches title and ingredients)
  and select menus for course, cuisine and dietary tags. Update the count as I filter, and
  show an empty state and a "Clear filters" button.
- **Recipe page**: the ingredients **stay in view while you read the method**. On a wide
  screen they are a sticky column on the left. On a phone they are a drawer pinned to the
  top, with a "Jump to method" link. Plus and minus buttons scale every quantity into
  kitchen fractions like ¾ and 1½, and a line counts what is prepped. The method is large,
  numbered type for reading at arm's length. Finish with the cook's tip.
- **Print recipe**: a button that prints one clean page with the scaled ingredients,
  numbered method and tip, and no site chrome.
- **About the cook**: a short personal bio.
- **Newsletter signup**: first name and email, with an inline error and a clear saved state.

**Design & content notes:**

- White page, copper (`#9c4a17`) for anything you can press, and olive (`#55632a`) for what
  is done. Fanwood Text for titles and method, Commissioner for amounts and controls. Use
  Commissioner's numerals in recipes, because Fanwood's 1 looks like a capital I. No
  cards, tag pills or text over photos.
- **Pictures must show the actual dish.** Use my own photos if I have them. Otherwise draw
  each dish from above in SVG, from its real ingredients, in the pan or bowl it is cooked
  in. Don't use a stock photo of a different dish.
- Write real, specific recipe copy from my answers, never "lorem ipsum". Check that the
  blurb, ingredients and method agree with each other.
- Use a small client-side hash router so Home, Recipes, each recipe and About have
  shareable URLs, with a page title for each.
- Keep it accessible (semantic HTML, labelled fields and filters, keyboard support, good
  contrast, reduced motion) and mobile-first.

**Save every subscriber for real**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define a private table that only
  editors can read, and a public mutation that validates the fields, limits repeat
  calls and saves one row per submission ID.
- Post the form to `/wp-json/spacepress/v1/actions/<mutation>`. Show success only
  after a 200. On an error, keep what the visitor typed and say what went wrong.
- Give me an editor-only `/inbox` page and a CSV download.
- Don't promise an email unless you have set up sending. [The private inbox
  guide](https://spacefast.com/docs/guides/request-inbox) has working code.
- Build it, then test it with `npx --yes spacefast@0.19.0 dev --dir dist`. The project's
  own dev server doesn't serve `/inbox`. Open `/index.html`, because this
  version shows a WordPress page at `/` locally. The published Space serves the
  homepage at `/`. Submit once signed out, find the row
  in `/inbox` as an editor, and check that a signed-out visitor can't open `/inbox`.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="recipes"></script>
```

**Publish the finished site to Spacefast**

Build the pages into `./dist/public`, then copy `sp/` and `spacefast.config.ts` into `./dist`.
Publish `./dist`, so the pages and the form's server code go live together.
Check the files for private data and leave out credentials and local state.

```sh
npx --yes spacefast@0.19.0 check ./dist
npx --yes spacefast@0.19.0 publish ./dist --wait
```

Give me the published URL. If I'm not signed in, the CLI starts a temporary
account. Its Spaces are private and expire, so tell me to run
`npx --yes spacefast@0.19.0 open --dashboard` and add my email before I share
the link. Keep `.spacefast/` out of Git.

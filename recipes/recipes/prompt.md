Build me a **weeknight recipe blog with a filterable recipe index and printable, scalable recipe pages** as a **Vite + React app** (keep dependencies minimal — just React; no UI kit).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's your name and the blog's name?
2. What cuisine or style is the focus (e.g. Mediterranean weeknight, baking, one-pot)?
3. Give me 3–5 starter recipes, including one signature dish, with ingredients and steps.
4. Which dietary tags should the filters support (e.g. vegetarian, gluten-free, 30-minute)?

**Then build a complete, polished, responsive site with:**

- **Home** — a full-bleed hero featuring this week's signature recipe (big title, blurb, "Get the recipe" button) plus a "Fresh from the kitchen" grid of the latest recipes.
- **Recipe index** — every recipe as a card, with a live search box (matches title and ingredients) and chip filters for course, cuisine, and dietary tags. The result count updates as I filter, and there's a friendly empty state and a "clear filters" button.
- **Recipe page** — hero photo, intro in the cook's voice, a prep / cook / total / serves stat bar, an **ingredients list with a serving-size scaler** (a slider plus +/− that recomputes every quantity into nice kitchen fractions like ¾ and 1½), checkable ingredients, a numbered step-by-step method, and a "Nora's tip" callout.
- **Print card** — a "Print card" button that opens the browser print dialog showing a clean, single-page card (title, scaled ingredients, numbered method, tip) with all the site chrome hidden via a print stylesheet.
- **About the cook** — a warm, personal bio with a photo and a few playful stats.
- **Newsletter / save-this-recipe signup** — name + email that validates the email and shows a friendly "You're on the list!" success state on submit.

**Design & content notes:**

- Warm, appetizing editorial feel: cream paper background, a copper/terracotta accent, a deep-olive secondary, an elegant serif (e.g. Fraunces) for headings and a clean sans (e.g. Inter) for body. Generous whitespace, rounded cards, soft shadows.
- Write real, specific recipe copy from my answers — never "lorem ipsum". Invent believable intros, quantities, steps, and tips. Make the signature dish genuinely appealing.
- Use real images. Pull free food photos that fit each recipe, e.g.
  `https://picsum.photos/seed/pasta-1/1200/800` (vary the seed for ingredients, dessert, and a cook-in-the-kitchen shot), with descriptive `alt` text.
- Use a small client-side hash router so Home / Recipes / each recipe / About are real shareable URLs, and keep the serving scaler state on each recipe page.
- Keep it accessible (semantic HTML, labelled form fields and filters, keyboard support, good contrast) and mobile-first (collapsing nav, filters stack above results on small screens).

**Save every subscriber for real**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define a private table that only
  editors can read, and a public mutation that validates the fields, limits repeat
  calls and saves one row per submission ID.
- Post the form to `/wp-json/spacepress/v1/actions/<mutation>`. Show success only
  after a 200. On an error, keep what the visitor typed and say what went wrong.
- Give me an editor-only `/inbox` page and a CSV download.
- Don't promise an email unless you have set up sending. [The private inbox
  guide](https://spacefast.com/docs/guides/request-inbox) has working code.
- Test it with `npx --yes spacefast@0.19.0 dev`: submit once signed out, find the row
  in `/inbox` as an editor, and check that a signed-out visitor can't open `/inbox`.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="recipes"></script>
```

**Publish the finished site to Spacefast**

Build the pages into `./dist` and copy `sp/` and `spacefast.config.ts` beside them.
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

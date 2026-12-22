Build me a **mobile-first "link in bio" page for a food creator** as a single,
self-contained HTML file with CSS (no build step, no framework).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's your name, what do you make/create, and a one-line bio?
2. What's the single most important thing you want visitors to click right now (the primary CTA)?
3. List 4–6 links you want as buttons, with their labels and URLs.
4. Which social platforms should show, and do you have a recent video to feature?

**Then build a complete, polished, responsive one-pager with:**

- My name large and a one-line bio.
- **A recipe card box.** Each link is an index card standing in the box, with a labelled
  tab sticking out (Recipes, Cookbook, Video). Each card shows a title and one line about
  it, and the whole card is the link. Overlap the cards so they read as a stack, stagger
  the tabs, and lift a card slightly when it is hovered or focused.
- The **one thing I want clicked now** is the first card, pulled up far enough to show a
  photo.
- The **front of the box holds the newsletter signup**: a labelled email field that
  validates the address, a clear "You're on the list" state, and a saved signup that is
  remembered on return.
- A footer with a contact email and my social links as words.

**Design & content notes:**

- It should look like it lives in a kitchen: gochujang red box (`#bd2616`), rice-white
  cards (`#fbfbf6`) with ruled lines, and scallion-green tabs (`#b9d98a`), all with a dark
  outline. Caprasimo for names and titles, DM Sans for notes. No pills, icon tiles or
  gradients.
- Mobile-first: big tap targets and one column. On a desktop, my name stands beside the box.
- Write real-sounding copy from my answers, never "lorem ipsum". Don't invent follower
  counts, badges or reviews. Use example.com for any link I haven't given you.
- Use one real food photo that matches its card, for example from Unsplash. Open it before
  you use it and write `alt` text for what it shows.
- Keep it accessible (semantic HTML, a labelled email field, keyboard support, good
  contrast, `prefers-reduced-motion`). No build step: one `index.html`.

**Save every subscriber for real**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define a private table that only
  editors can read, and a public mutation that validates the fields, limits repeat
  calls and saves one row per submission ID.
- Post the form to `/wp-json/spacepress/v1/actions/<mutation>`. Show success only
  after a 200. On an error, keep what the visitor typed and say what went wrong.
  Give the form `method="dialog"`, so a click before the script loads can't put the answers in the URL.
- Give me an editor-only `/inbox` page and a CSV download.
- Don't promise an email unless you have set up sending. [The private inbox
  guide](https://spacefast.com/docs/guides/request-inbox) has working code.
- Test it with `npx --yes spacefast@0.19.0 dev`. Open `/index.html`, because this
  version shows a WordPress page at `/` locally. The published Space serves the
  homepage at `/`. Submit once signed out, find the row
  in `/inbox` as an editor, and check that a signed-out visitor can't open `/inbox`.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="links"></script>
```

**Publish the finished site to Spacefast**

Keep the pages in `public/`, with `sp/` and `spacefast.config.ts` next to that folder.
Publish the project folder, so the pages and the form's server code go live together.
Check the files for private data and leave out credentials and local state.

```sh
npx --yes spacefast@0.19.0 check .
npx --yes spacefast@0.19.0 publish . --wait
```

Give me the published URL. If I'm not signed in, the CLI starts a temporary
account. Its Spaces are private and expire, so tell me to run
`npx --yes spacefast@0.19.0 open --dashboard` and add my email before I share
the link. Keep `.spacefast/` out of Git.

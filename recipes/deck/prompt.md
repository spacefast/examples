Build me a **presentable investor pitch deck that runs in the browser** as a
vanilla-JS app — a single `index.html` plus a small CSS and JS file, with
[reveal.js](https://revealjs.com) loaded from a CDN (no build step).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the company and one-line pitch?
2. What are the 6–8 slide topics? (default: Title, Problem, Solution, Market, Traction, The Ask)
3. What's the ask / closing slide content? (round size, use of funds, milestones, team)
4. Any brand colors, a logo, or photos I should use? (optional — pick a tasteful default if I skip this)

**Then build a complete, polished, responsive deck with:**

- **One sentence and one drawing on every slide.** The sentence is the headline
  and makes a full claim, with the number in it. The drawing beside it shows the
  same claim. No bullet lists, cards, logos or photos.
- **One object that travels.** Pick a thing from my business (Northwind moves
  records out of a data warehouse, so it uses a crate). It is the only yellow
  thing in the deck. On each slide it plays a part in the drawing, and it flies
  from its place on one slide to its place on the next.
- These slides, with vertical sub-slides (press ↓) for detail:
  - **Title**: company and pitch, round and date.
  - **Problem**: the cost of today's way, drawn as part of a working week.
  - **Solution**: what people build with it, then a sub-slide on how it stays safe.
  - **Market**: TAM, SAM and SOM as nested circles with areas drawn to scale.
  - **Traction**: monthly revenue as stacks of crates, each worth a fixed amount.
  - **The ask**: accounts today against the goal, then sub-slides for use of
    funds and for the team.
  - **Close**: an invitation to a live build and one email address.
- **Speaker notes** on every slide (reveal.js `<aside class="notes">`), opened with
  the `S` key in a second window with a timer. Put the supporting facts there.
- **Keyboard navigation** (← → to move, ↓ ↑ within a group, `F` fullscreen, `O`
  overview), a help button and the `?` key for a list of shortcuts, and **PDF
  export** (`E` switches to reveal.js print-pdf mode, then Save as PDF).

**Design & content notes:**

- Flat cobalt background, white type and drawings, one yellow. Schibsted Grotesk
  throughout, with the sentence as large as the slide allows.
- Draw everything as inline SVG with flat shapes and a text alternative. Text
  inside a drawing must still be readable on a phone.
- Let each slide fill the window, sizing type and drawings with container query
  units, so nothing sits off the slide. On portrait screens the drawing goes under
  the sentence. PDF pages are 16:9.
- Use realistic content based on my answers, never "lorem ipsum". Invent
  consistent numbers if I leave gaps (monthly growth, monthly revenue and ARR must
  agree) and label estimates. Don't name real companies as employers, customers or
  sources unless I give them to you.
- Load reveal.js and its notes plugin from a CDN at an exact version.
- Keep it accessible: real heading levels, AA contrast, full keyboard use, a
  native dialog for help, and no flying object with `prefers-reduced-motion`.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="deck"></script>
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

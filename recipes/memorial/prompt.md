Build me a **quiet, dignified memorial tribute page for someone I've lost** as a
plain HTML & CSS site (a single `index.html`, no framework and no build step).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. Whose memorial is this — their full name, the years (born–passed), and a short epitaph or line they lived by?
2. Share a short life story with the years that mattered, and one portrait photo if you have one.
3. What service or celebration details should I include — date, time, place, reception, live stream, and any donation request in lieu of flowers?
4. Should visitors be able to leave memories, and who will review them before
   they appear?

**Then build a complete, responsive page that says very little and says it plainly:**

- The **opening**: one portrait, their name, their years, and a line they used to say set
  large beside it. If I give you a photo, show it uncropped. If I don't, cut a simple
  silhouette in SVG. Never use a stock photo of a stranger as the portrait.
- **Their life** as four to six dated sentences, with the year in the margin.
- **Service**: before the day, the date, time, address, reception and any live stream, each
  on its own line with a directions link. After the day, one sentence saying it was held.
  Follow it with the family's wish for gifts in lieu of flowers.
- **Memories**: what people wrote, in larger type than the rest of the page, each with the
  writer's name. No quotation marks, boxes or avatars. Start with a few I give you.
- **Leave a memory**: a name and a message. Check both, save the memory privately, and say
  that the family reviews each note before it appears.
- One small drawing of something that was theirs, such as a pressed flower from their
  garden. Nothing else decorative.

**Design and content notes:**

- One typeface, EB Garamond, in two or three sizes. Soft white, warm grey text and one
  muted colour taken from the drawing. A lot of empty space. No cards, icons, slogans,
  animation or labels above headings.
- Write the way the family would speak: short, exact, no sentiment for effect. Use my
  answers and don't invent facts about a real person. Ask me when something is missing.
- If I give you more photographs, set them one below another with a plain caption.
- No build step: a single `index.html` with its CSS and a small script.
- Label the fields, support the keyboard, keep AA contrast, and design the loading, empty
  and error states of the memories as quietly as the rest.

**Save every memory for real**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define a private table that only
  editors can read, and a public mutation that validates the fields, limits repeat
  calls and saves one row per submission ID. Entries are hidden by default. Give editors a **Show** button and a public query that returns only approved entries, without email addresses.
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
<script src="https://spacefast.com/badge.js" data-example="memorial"></script>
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

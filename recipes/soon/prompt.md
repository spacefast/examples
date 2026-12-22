Build me a **single-screen "coming soon" teaser page** as a vanilla-JS app
(a single `index.html` plus a small CSS and JS file, with no framework and no build step).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the product name, one-line promise, and intended audience?
2. What's the target launch date, and should the page show an exact date or a
   looser season/month?
3. Where should signups go, and what consent or privacy note belongs beside the
   form? (By default they are saved in a private list you can export.)
4. Which contact address should appear, and do you have social links of your own to add?

**Then build a complete, polished, responsive single screen with:**

- A **mountain at dawn whose light depends on the launch date**. Months out it is night. As
  the days run down the sky warms, the sun climbs behind the peak and the snow catches it. On
  launch day it is full daylight. Draw it in inline SVG and drive every colour from one number.
- The **days left** as the biggest thing on the page, set in the sky, with a smaller line of
  hours, minutes and seconds and the target date.
- On the dark ground below: the headline, the one-line promise, and an **email form** with a
  visible label and inline errors for empty and malformed addresses. It changes to a saved
  message on success and shows that again to a returning visitor.
- A designed **launch state**: once the date passes, the count gives way to "Early access is
  open." in daylight, and the form stays.
- A one-line footer with the contact address, plus any social links I gave you.

**Design & content notes:**

- One typeface, Sora. The only colours are the sky's: night indigo through to morning peach,
  and the ground. No cards, blur, grain, photos or invented waitlist counts.
- Drive everything from one `LAUNCH` constant at the top of the script. Keep white text
  readable against the sky at every stage, not only today's.
- Let the sun climb once on load to where it belongs today, then hold still. With reduced
  motion, start there.
- No build step: one `index.html` with a linked CSS and JS file.
- Keep it accessible: semantic HTML, a labelled field, a skip link, visible focus and AA
  contrast. Don't put the ticking seconds in a live region.

**Save every waitlist signup for real**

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
<script src="https://spacefast.com/badge.js" data-example="soon"></script>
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

Build me a **single-screen "coming soon" teaser page** as a vanilla-JS app
(a single `index.html` plus a small CSS and JS file — no framework, no build step).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the product name, one-line promise, and intended audience?
2. What's the target launch date, and should the page show an exact date or a
   looser season/month?
3. Where should signups go, and what consent or privacy note belongs beside the
   form? (Give me the form endpoint or mailing-list URL, or say "demo only".)
4. Which contact and social links should appear, if any?

**Then build a complete, polished, responsive single screen with:**

- A small logo mark + product name, a confident serif headline, and the
  one-line promise underneath.
- A **live launch countdown** to the target date — days / hours / minutes /
  seconds, updating every second, with a tidy "Targeting <date>" line. When the
  date passes it should flip to a "We're live" state instead of going negative.
- An **email capture** with real validation (friendly inline errors for empty
  and malformed addresses) that swaps to a warm "You're on the list" success
  state on submit, and remembers a returning visitor via localStorage so they
  see the thank-you again instead of the form.
- A subtle **waitlist counter** ("Join N builders already waiting") that ticks up
  by one once you've joined.
- A row of **social links** (X, GitHub, LinkedIn) plus a contact email.

**Design & content notes:**

- Calm, premium, pre-dawn mood: a near-black base with a soft animated
  gradient "aurora" (amber → violet → rose) glowing up from the horizon, a
  frosted-glass card, and a fine film grain. A serif display face (e.g. Fraunces)
  for the headline and a clean sans (e.g. Inter) for everything else.
- Use realistic content based on my answers — never "lorem ipsum". Invent a
  believable promise and waitlist number if I leave gaps.
- This page can stand entirely on its CSS gradient atmosphere — no hero photo
  needed. If you do add imagery (e.g. an Open Graph preview), use real free
  photos that fit, e.g. `https://picsum.photos/seed/soon-og/1200/630`, with
  descriptive `alt` text.
- No build step — a single `index.html` with a linked CSS and JS file that opens
  straight in a browser. Drive the countdown from one editable `LAUNCH` date
  constant; make the form actually validate; persist the signup in localStorage.
- Keep it accessible (semantic HTML, a labelled email field, a skip link,
  keyboard support, `aria-live` on the countdown and form status, good contrast,
  and a `prefers-reduced-motion` fallback that stills the animation).

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="soon"></script>
```

**Publish the finished site to Spacefast**

Put the finished public files in `./dist` with `index.html` at the root.
Check the files for private data and leave out source files, credentials
and local state. Run the Spacefast CLI from the same directory for updates.

```sh
npx --yes spacefast@0.17.0 check ./dist
npx --yes spacefast@0.17.0 publish ./dist --prebuilt --wait
```

Give me the published URL. For an unclaimed Space, share the preview link,
claim link and claim instructions with me privately. Keep `.spacefast/`
out of Git.

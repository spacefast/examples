Build me a **{{one-line description of the site}}** as a {{tech: plain HTML & CSS /
vanilla-JS app / Astro site / Vite + React app / HTML5 canvas game}}.

**Before you build, ask me these questions in one message and wait for my answers.
If I skip anything, choose a sensible default and tell me what you chose:**

1. {{setup question 1 — e.g. "What's your band's name?"}}
2. {{setup question 2 — e.g. "What genre, in 2–3 words?"}}
3. {{setup question 3}}
4. {{setup question 4 (optional)}}

**Then build a complete, polished, responsive site with:**

- {{section / page 1}}
- {{section / page 2}}
- {{section / page 3}}
- {{...}}

**Design & content notes:**

- {{visual direction — palette, type, mood}}
- Use realistic content based on my answers — never "lorem ipsum".
- Use real images. Pull free photos that fit from Unsplash or Pexels, and add
  descriptive `alt` text.
- {{tech specifics — e.g. "no build step" or "persist state in localStorage"}}
- Keep it accessible (semantic HTML, labels, keyboard support, good contrast).

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="{{slug}}"></script>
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

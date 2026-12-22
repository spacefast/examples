Build me a **daily five-letter word-guessing game** as a self-contained
**vanilla-JS app** with plain `index.html`, `style.css` and JS files, no framework and
no build step.

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What should the game be named, and is there a theme for the word list (general English, movies, food, or your own custom word pack)?
2. Which two colors should mark right spot and different spot? The default is blue and orange, which color-blind players can tell apart.
3. What hashtag or site name should appear when players share their result grid?
4. Should it be a fresh word every day, or an unlimited "play again" practice mode?

**Then build a complete, responsive game with:**

- **One huge row to write in.** It stays in the same place just above the keyboard for
  the whole game. Letters are as big as the screen allows and sit on five thick lines,
  and the line for the next letter is blue. Finished guesses shrink and stack above it.
  Never draw a grid of empty boxes.
- **Answers by color and shape.** Enter turns the letters over one at a time: a blue
  square for right letter and right spot, an orange circle for right letter and
  different spot, and a plain grey letter for not in the word.
- A **QWERTY keyboard as the footer**, across the full width on a phone. Each key takes
  the same color and shape as its best-known answer. Physical keyboards work too.
- **Daily word** worked out from the date, so everyone gets the same one. Also offer
  practice words that don't count toward stats, and a way back to today's word.
- When the round ends, the **result replaces the keyboard**: "Solved in 3" or "The word
  was ...", a countdown to the next word, Share result and Play practice word. At
  midnight an open page deals the new word, but a round in play, or a guess
  being typed, can still be finished.
- **Stats**: played, win rate, current and longest streak, and how many guesses each
  win took, with today's marked.
- **Share result** makes a spoiler-free grid (🟦🟧⬛). Use the Web Share API on phones
  and the clipboard elsewhere.
- **How to play** with three example words. On an empty board, say what to do and what
  the two colors mean, so nobody has to close a dialog before playing.
- Save the board, stats and theme in `localStorage`. Save each guess before its
  animation runs, so closing the page never loses one.

**Design and content notes:**

- White page, near-black letters, blue `#0b57c2` and orange `#f59300`. Add a dark theme.
  Use Lora for the name and every guessed letter, and Nunito for the rest.
- Get **repeated letters** right. Mark right spots first, then give "different spot"
  only while the answer still has an unused copy of that letter.
- Use a curated list of a few hundred or more answers and a larger list of accepted
  guesses. For anything else, shake the row and say "Not in word list".
- No images.
- Announce each result to screen readers, keep visible focus, AA contrast and labelled
  buttons, and honour `prefers-reduced-motion`. It must fit without scrolling at 320 px
  wide and on a phone held sideways.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="word-game"></script>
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

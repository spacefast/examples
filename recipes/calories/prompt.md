Build me a **single-page food diary** that logs meals and tracks calories plus
protein, carbs and fat against my goals, as a **vanilla-JS app**
(one `index.html`, one CSS file, one JS file, no build step, no framework). Persist
everything in `localStorage` so my diary is still there when I come back.

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's your daily calorie goal, and your protein/carb/fat targets (in grams or percentages)?
2. What should the app be called, and whose diary is it (a name for the header)?
3. Any dietary style to plan it around (high-protein, low-carb, vegetarian, balanced)?
4. List 4 to 6 go-to foods or meals you eat often so we can preload them as quick-add favorites (with rough calories/macros).

**Then build a complete, responsive app with:**

- **One plate for the day.** Draw a white enamel plate in SVG. Every food I log is
  a slice as wide as its share of my calorie goal, coloured and patterned by meal,
  with its calories written on it. Empty china is what I have left. The slice sweeps
  in when I log it. Over the goal, the plate is full and a red band grows around the
  rim. An empty day says "No meals logged for this day" on the plate.
- Under the plate, the calories **remaining** or **over goal** in large figures, then
  protein, carbs and fat against their targets.
- A **meal diary** for Breakfast, Lunch, Dinner and Snacks with a subtotal and an add
  button for each. Every item shows calories and macros and can be removed, with Undo.
  Pointing at an item lifts its slice, and pointing at a slice marks its item.
- **Quick add**: my go-to foods. One tap logs a food into the meal that fits the time
  of day.
- An **Add food** dialog with name, meal, calories, protein, carbs, fat, a servings
  slider and "Save to quick add". Typing a known food fills in its numbers. Enter adds
  the food.
- A **date switcher** (previous, next, a date picker and the left and right arrow
  keys). Each day keeps its own entries. If the page is still open on today after
  midnight, move it to the new day. Leave any other day I picked where it is.
- A **Goals** dialog for name, plan, calorie goal and macro targets, with a live check
  that the macros add up to the calorie goal, and Clear day.
- **This week** as seven small plates I can tap to open that day, with average
  calories, average protein and days logged.

**Design and content notes:**

- Use Nunito Sans for everything. The page is a pale blue tiled wall, the plate has a
  blue rim, breakfast is yolk yellow, lunch leaf green, dinner tomato red and snacks
  plum. Use those four colours for meals and tomato for the main button. Light theme.
- On a wide screen the plate stays in view on the left while the diary scrolls on the
  right. On a phone the plate comes first in one column.
- Preload sample days for the named person: a partly logged today, a full yesterday
  and five earlier days. Use believable foods and numbers. No photos and no emoji.
- Save everything in `localStorage` as soon as it changes.
- Keep it accessible: real labels, `<dialog>`, keyboard support, a text label on the
  plate that says how much is logged, AA contrast, 44 px targets and
  `prefers-reduced-motion`.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="calories"></script>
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

Build me a **task-tracking app with a kanban board, a list view and a
task detail drawer** as a **Vite + React app** that saves everything in the
browser (no backend, no accounts, all state in `localStorage`).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What does the app track and who's it for (e.g. "a product sprint for a small
   mobile-app team", "my freelance client work", "a content calendar")?
2. What are the workflow lanes/columns (e.g. Backlog, To do, In progress,
   In review, Done)?
3. Who's on the team: 3 to 5 names with a role each, and what labels do you use
   (e.g. Design, Frontend, Backend, Bug, Growth)?
4. Seed it with a believable starter set of ~12 tasks across the lanes, or tell
   me a project and I'll invent realistic ones.

**Then build a complete, responsive app with:**

- **The board is the page.** One slim bar at the top, then the lanes edge to edge
  and down to the bottom of the window. Lanes touch each other and share a rule.
  There is no hero, no welcome text and no boxed stats.
- A **lane** per status with its name, a live task count and an add button. Cards
  are **draggable between lanes**: the lane under the card turns the accent colour
  and opens a slot. Shift with the left or right arrow moves a focused card.
- **Cards** with the title, labels as plain words, priority as four small bars
  beside its name, subtask count, comment count, due date ("Today", "In 3d",
  "2d overdue") and the assignee's initials. A few cards carry a small wireframe
  drawn in SVG.
- A **bar** with the app name and project, counts for in flight, shipped, overdue
  and cycle done, search, one **Filters** button, a Board and List switch, a theme
  button, reset and New task. Filters open under the bar for person, priority and
  label. The button shows how many are on, and a line says "Showing 4 of 13 tasks"
  with Clear filters.
- A **List view**: the same tasks as a real table, grouped by status or sorted by
  priority or due date from the column headings. Rows stack on phones.
- A **task drawer** from the right. The top edge is a strip of all the lanes, so
  changing status is one tap and works on touch screens. Below it: title, assignee,
  priority, due date, labels, description, subtasks you can check, add and delete,
  comments, and Delete task. Esc or a click outside closes it. Deleting offers Undo,
  and a new task left blank is thrown away.
- **Sample tasks** on first load with dates counted from today, and a **reset**.

**Design and content notes:**

- Use Figtree for everything. The wall is a light warm grey, the cards are white,
  text is black, and one cobalt (`#1f45e0`) marks only what is active: New task,
  filters that are on, the lane under a dragged card, the open card. Do not colour
  labels, priorities or lanes. Include a dark theme with the same rule.
- Use realistic content based on my answers, with believable task titles, owners
  and short comment threads where I leave gaps. Use initials for people, no photos.
- Save tasks, theme and view in `localStorage` so edits survive a refresh.
- On phones show one lane per screen with swipe and a row of lane tabs, and make
  the drawer full width.
- Keep it accessible: labelled controls, real buttons and inputs, visible focus,
  focus that returns to the card after the drawer closes, AA contrast in both
  themes, 44 px targets and `prefers-reduced-motion` support.
- Vite + React with `base: "./"` so it works from any subpath, and a
  `public/_redirects` file containing `/*  /index.html  200`.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="app"></script>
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

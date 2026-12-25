# Tasklane

[Open the live site](https://app.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fapp) or [start from the prompt](./prompt.md).

A sprint board built with Vite and React. The board is the page: one bar at the
top, then five lanes edge to edge (Backlog, To do, In progress, In review, Done).
There is no backend and no account. Everything is saved in `localStorage`.

Drag a card to another lane, or focus it and press Shift with an arrow key. Search
and one Filters button narrow the board by person, priority and label. List view
shows the same tasks as a table you can sort. Opening a card slides in a drawer
where you change status, assignee, priority, due date, labels and description,
check off subtasks and add comments. Deleting a task offers Undo.

The sample is a mobile sprint for "Orbit" with five teammates and 13 tasks, dated
from today. Reset brings it back. Phones show one lane per screen with tabs.

`prompt.md` is the prompt that builds it. The live link is in `meta.json`.

## Files

- `site/src/App.jsx`: state, filters, moves, delete and undo.
- `site/src/components/`: bar, board, card, list, drawer and card wireframes.
- `site/src/lib/seed.js`: the sample team and tasks.
- `site/src/styles.css`: colours for both themes and all layout.

## Run it locally

```bash
cd site
bun install
bun run dev
```

`bun run build` writes the static files to `site/dist/`.

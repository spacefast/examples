# Todo workspace

Plan a day in a list, move work across a board and give each task its own link. Use this example when some tasks are private and others belong to everyone signed in to the app. For a smaller board where all visitors see the same cards, try [Kanban](../starters/kanban/).

## Run it locally

Use Spacefast CLI 0.19.0 from this folder. The app uses [spacefast.config.ts](./spacefast.config.ts). It needs no package install or sample password.

```sh
sf check
sf dev
```

Open the local address. Choose **Sign in to edit** in the development toolbar, then **Set up board**. This creates the columns and project groups. The board starts empty.

1. Add “Scout the riverside route” to **Now**. Leave visibility on **Private**.
2. Open the task. Add “Check the ferry schedule” to the checklist and check it off. Choose **Full page**, reload and confirm it’s still checked.
3. Open the same task URL in a signed-out browser. You should get a not-found page. The workspace should ask you to sign in.
4. Switch to **Board** and move the task to **Later**. Switch back to **List** and open **Later** to see it there.

## Follow one task

[The schema](./sp/schema.ts) sets the owner from the signed-in account. The owner, assignee and app administrators can read and edit a private task. Sharing gives every signed-in app user read and edit access. Only the owner and administrators can delete a task. Column and project names are shared. Keep private details on the task itself.

[Server actions](./sp/server.ts) move tasks, check for stale checklist edits and schedule work. Set a date to move a task to its chosen column at 09:00 UTC. The job runs when the scheduler picks it up. Completing a repeating task creates the next occurrence for its original owner. Completing a blocker also releases dependent tasks, even when they belong to someone else. The response omits their IDs and count. **Complete & stop recurring** ends the series.

[The workspace](./sp/app/page.tsx) uses the same [filters and grouping rules](./sp/lib/todo.ts) in both views. The full [task page](./sp/app/tasks/%5Bid%5D/page.tsx) uses the task ID and the same access rules, so copying a link doesn’t grant access.

Run the rules with Node.js 24 or newer.

```sh
node --test tests/domain.test.mjs
```

Adapted from the MIT-licensed [Todo app](https://github.com/spacefast/spacepress/tree/bdc19b061b5544484174b466274a6345b1cbbf6c/examples/todo) and [task module](https://github.com/spacefast/spacepress/tree/bdc19b061b5544484174b466274a6345b1cbbf6c/packages/todo). This copy keeps the task rules in the app so you can run the folder on its own. See [LICENSE](./LICENSE).

## Check the app in Chromium

With `sf dev` running, replace `PORT` with its local port. The test sets up an empty board if needed and leaves one new private task in your local database. It checks the task link as a signed-out visitor and verifies that a move on the board also changes the list.

```sh
pnpm --dir tests add -D @playwright/test
pnpm --dir tests exec playwright install chromium
node tests/smoke-todo.mjs PORT
```

For the cross-account check, use a disposable local Studio site. This command adds two subscribers with random passwords and leaves their test data on that site. It verifies that completing someone else’s shared task neither exposes their private dependent nor transfers ownership of their recurring task.

```sh
node tests/shared-tasks.mjs PORT
```

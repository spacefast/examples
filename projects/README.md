# Interval

Plan a team's work on a shared timeline. Open a task to change its schedule,
assign an owner or leave a comment. The list and timeline use the same
SpacePress records.

## Run locally

Use Node.js 24 or newer, pnpm and Spacefast CLI 0.19.0. In this directory run

```sh
pnpm install --frozen-lockfile
pnpm typecheck
npx --yes spacefast@0.19.0 dev
```

The [SpacePress config](spacepress.config.ts) sets the site name and colors. After changing the data model or actions, run `pnpm generate` and review the client types and migrations in `sp/_generated`.

Open the development URL and sign in as an editor or administrator. Choose
**Load sample project** to add the Harbor Design Week schedule or start with
**New project**. The sample writes actual, editable tasks, only on request.

- **Projects** switches between plans. Copy the URL after switching to share a
  plan with another editor of the same Space.
- **Add task** creates a task. Enter a workstream name to group related work.
  Start and due dates are inclusive. Use the date heading to jump to a day or
  the arrow buttons to shift the view by a week. **Assign me** fills in your
  display name.
- Use the circle beside a task to complete it or reopen it. Open the task
  title to edit details and post comments. Comments save separately from task
  edits. Teammates’ changes arrive through SpacePress Live. Open forms keep
  their draft when someone else edits a task or adds a comment.
- Use **Filter** to narrow the view by owner and status. Progress always
  counts the whole project. Use **List** for owner names and due dates.
- Open **Edit project**, select **Archive project** and save. An archived plan
  keeps its tasks and comments and prevents writes to them until restored.
  Clear the checkbox and save to resume work.

## Access and storage

One Space serves one team. Its WordPress editors and administrators can work
on every project. Other accounts and guests have no project access. Assignments
use names, so you can also track a contractor without creating an account.
An assignment never grants access. Manage team roles in WordPress.
The server records each comment’s author from the signed-in user. If a
response is lost, retry the same draft in the open dialog. SpacePress
`once` returns the original comment ID without posting a second copy.

[sp/data.ts](sp/data.ts) links projects, tasks and messages with `f.ref`.
The table API allows editor reads only. Mutations check the signed-in editor’s
permissions, validate input, and write through the same viewer’s `db`. Project
and task edits include a revision to catch changes saved since a form opened.
Dates use days since 1970-01-01 to keep due dates consistent across time zones.

[browser/App.tsx](browser/App.tsx) uses Base UI menus and dialogs. The
generated SpacePress client subscribes to projects, the selected plan’s tasks
and the open task’s comments. Each subscription reads up to 100 rows in ID
order. A full page starts another subscription to keep larger plans current.
The refresh button asks SpacePress to recheck the active subscriptions.
Change the palette in [sp/app/style.css](sp/app/style.css).

[sp/overview.ts](sp/overview.ts) counts active projects and tasks still to
start or in progress on those projects. Editors see these totals in WordPress
admin and on the workspace guide. Agents can discover the editor-only
`workspaceSummary` query. The tables and write actions stay out of agent discovery.

From the repository root, run `node scripts/apps/run.mjs projects` after
setting up the shared browser harness. It uses disposable local WordPress
accounts and exercises permissions, scheduling, filters, live comments and
completion across two tabs, a lost comment response, a stale draft, reload
and archive recovery.

Edit the [public workspace guide](sp/app/guide/page.md) in Gutenberg when you change the workflow.

## Remix prompt

> Adapt Interval to coordinate a weekly magazine. Start with workstreams for
> reporting, editing and layout. Let editors schedule articles, assign owners,
> discuss drafts and check off publication. Keep the private SpacePress tables,
> editor-only actions, responsive timeline and list. Update the optional sample
> project with a realistic issue schedule. Run the browser flow against local
> WordPress and verify an ordinary subscriber can't see an issue.

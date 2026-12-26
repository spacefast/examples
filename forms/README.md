# Fold

Build forms for a single Space, publish a version at a stable address, and keep the next draft private. Visitors can answer short text, email, long text, single-choice and five-point rating questions. Editors see individual submissions, completion counts, choice distribution, average ratings and a CSV download.

## Run locally

Use Node.js 24 or later and pnpm.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
npx --yes spacefast@0.19.0 dev
```

The [SpacePress config](spacepress.config.ts) sets the site name and colors. After changing the data model or actions, run `pnpm generate` and review the client types and migrations in `sp/_generated`.

Sign in as a local WordPress administrator using Studio. Choose **Use sample form** for a print workshop registration or **Blank form** to start with an empty sheet. To create another form, open the title menu. The sample is saved only when you choose it.

1. Edit the title, description and questions. Select a row to change the answer type, choices or required setting. Use the arrows to reorder questions.
2. Save a draft and preview the form. Publish when ready, then choose **Share** and open the link in a private browser window. Use fictional answers when testing.
3. Leave **Responses** open while a visitor submits the form. The count, answers and breakdown update automatically. Export the CSV. Save a changed draft and check that visitors still see the published version. **Publish changes** replaces the live version. **Close form** stops intake and keeps the response history. When unpublished changes exist, use the title menu to close the form.

## Storage and access

SpacePress stores forms, editions and private submissions in three related tables. Each save adds an edition. Publishing switches the live flag in one mutation and closing clears it. A response references the exact edition the visitor saw. Space administrators and editors share all forms and responses. Ordinary members and signed-out visitors can only fill in published forms, subject to the Space’s access settings. Published links contain a numeric form ID and are discoverable. Use Space access settings to restrict who can open them. For the editor, sign in with a Space account that has editing rights.

[The React island](browser/App.tsx) uses the generated SpacePress client for editor-only table reads and WordPress Abilities for the workflow actions. `useLive` watches the selected form’s response count. Opening **Responses** loads the answers and keeps them current when the count changes. `useMutation` tracks saves and public submissions.

[The table policies](sp/data.ts) let visitors read only live editions and turn off direct writes. The server checks each answer against the live edition, rejects submissions from stale versions and deduplicates retries of the same submission ID. Each answer stores its original label and type, so renaming or reordering a question preserves the history. Exports guard against spreadsheet formulas. The dashboard reads 50 records at a time and builds summaries and downloads in the browser. Use it for modest volumes. A form supports 20 questions and 12 choices per choice question. This example has no email notifications or booking capacity limits.

## Verify the workflow

From the repository root, install the browser harness and run it against an isolated local WordPress site.

```sh
pnpm --dir scripts/apps install --frozen-lockfile
pnpm --dir scripts/apps exec playwright install chromium
node scripts/apps/run.mjs forms
```

Editors can read the [workspace counts](sp/overview.ts) in the guide, the SpacePress admin dashboard or the `workspaceSummary` ability. The summary returns counts only.

Edit the [public workspace guide](sp/app/guide/page.md) in Gutenberg when you change the workflow.

## Remix prompt

> Turn Fold into a volunteer intake form for a neighborhood print co-op. Ask about shifts, contact preferences and printmaking experience. Keep responses editor-only, preserve the current public form while drafts change, and test submission, closing and export with separate editor and visitor sessions.

# Orbit CRM

A sales pipeline for a small agency. One Space holds one shared book of business. WordPress editors and administrators can work with every contact and deal in that Space. Subscribers and visitors have no access to the records.

## Run locally

Use Node.js 24 or newer and pnpm.

```sh
pnpm install --frozen-lockfile
npx --yes spacefast@0.19.0 dev
```

The [SpacePress config](spacepress.config.ts) sets the site name and colors. After changing the data model or actions, run `pnpm generate` and review the client types and migrations in `sp/_generated`.

Open the local address and choose **Sign in to edit** in Studio. In a hosted Space, sign in with an editor account. Use **Load sample pipeline** in an empty workspace to save eleven fictional deals, or use **Add contact and deal** to start with your own records. Sample data persists like other records, so use a separate Space to try it out.

## Work a deal

1. Add a person, company and unique email in Contacts. Select the contact, then choose **New deal** to preselect that person.
2. Enter a dollar value and a next step. Move a deal by dragging it between columns or opening the deal and selecting its stage.
3. Add a note after a call. Activity records contact edits, deal changes, notes and their authors. Search by company, name, email or the relevant text in each view.
4. Save the outcome as Won or Lost. Lost deals stay available through **Lost**. Open the deal again to return it to the pipeline.

The open total includes Qualified, Proposal and Review in the current search. All values use USD, stored as integer cents. The app reads records in pages and searches them in the browser. SpacePress Live picks up other editors’ changes while the page is open. An open form keeps your draft and the original revision. If another editor saved first, the server refuses your stale edit. Copy any unsaved changes and reopen the record to review the latest version. No payment processing, email sync or automatic outreach is configured.

While a save is pending, the open panel locks its inputs and related deal links. If a note saves but refreshing the pipeline fails, the deal stays open with its unsaved fields. Choose **Try again** to reload the records without posting another note.

## Import contacts

Open **Contacts → Import CSV**. Paste the header and up to 25 contacts, with a total limit of 12,000 characters. Quote any value containing commas.

```csv
name,company,email
Mira Lee,"Northline, Inc.",mira@example.org
Pia Rao,Blue Finch,pia@example.org
```

Choose **Preview contacts** to review the names and normalized email addresses. If a row is invalid or an email already appears in the CSV or directory, correct the indicated row. Confirm the preview to save the entire batch and its activity history together.

Both actions send the CSV in the request body and use SpacePress `parseCsv` on the server. Confirmation repeats validation inside the transaction. If the reply is lost, retry from the same preview. SpacePress `once` returns the previous result for that editor and import request.

## How the pipeline stays current

The [React island](browser/App.tsx) calls the generated client’s `sales` query and binds the mutations with `useMutation`. Every committed contact edit, deal update and note appends an activity row. A single `useLive(client.activity.count())` subscription signals when to refresh the pipeline. The editor’s draft stays separate from the incoming records.

The [tables](sp/data.ts) link deals and activity to their contacts with `f.ref`. Editor-scoped mutations update the records and append history in the same transaction. The table API disables direct writes, including revision restoration. Activity is append-only.

Editors can read the [workspace counts](sp/overview.ts) in the guide, the SpacePress admin dashboard or the `workspaceSummary` ability. The summary returns counts only.

Edit the [public workspace guide](sp/app/guide/page.md) in Gutenberg when you change the workflow.

## Remix

Copy this directory into its own project. Keep the existing `spacepress.config.ts`, `sp/`, `browser/`, package manifest and lockfile together. The server actions and table access rules live in [sp/data.ts](sp/data.ts), the React island in [browser/App.tsx](browser/App.tsx), and the styling in [sp/app/style.css](sp/app/style.css).

> Adapt Orbit for my sales team. Ask me for our pipeline stages, currency and contact fields. Keep editor-only read access and all writes inside validated SpacePress mutations. Preserve existing activity. Update the forms and sample records together. Exercise editing, stage changes and reload in a disposable local workspace before sharing the app.

## Verify

Run `pnpm typecheck` in this directory. From the examples repository root, run `node scripts/apps/run.mjs crm` after installing the shared browser harness. It uses a fresh WordPress site and verifies the main workflow, denied direct writes, live updates between two tabs, preservation of unsaved drafts and rejection of stale edits. It also checks CSV validation, permissions and an import retry after a lost response.

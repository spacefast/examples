# Orbit CRM

A sales pipeline for a small agency. One Space holds one shared book of business. WordPress editors and administrators can work with every contact and deal in that Space. Subscribers and visitors have no access to the records.

## Run locally

Use Node.js 24 or newer and pnpm.

```sh
pnpm install --frozen-lockfile
npx --yes spacefast@0.19.0 dev
```

Open the local address and choose **Sign in to edit** in Studio. In a hosted Space, sign in with an editor account. Use **Load sample pipeline** in an empty workspace to save eleven fictional deals, or use **Add contact and deal** to start with your own records. Sample data persists like other records, so use a separate Space to try it out.

## Work a deal

1. Add a person, company and unique email in Contacts. Select the contact, then choose **New deal** to preselect that person.
2. Enter a dollar value and a next step. Move a deal by dragging it between columns or opening the deal and selecting its stage.
3. Add a note after a call. Activity records contact edits, deal changes, notes and their authors. Search by company, name, email or the relevant text in each view.
4. Save the outcome as Won or Lost. Lost deals stay available through **Lost**. Open the deal again to return it to the pipeline.

The open total includes Qualified, Proposal and Review in the current search. All values use USD, stored as integer cents. The app reads records in pages and searches them in the browser. Refresh to see another editor’s changes. A stale edit is refused so you can reload before editing again. No payment processing, email sync or automatic outreach is configured.

While a save is pending, the open panel locks its inputs and related deal links. If a note saves but refreshing the pipeline fails, the deal stays open with its unsaved fields. Choose **Try again** to reload the records without posting another note.

Edit the [public workspace guide](sp/app/guide/page.md) in Gutenberg when you change the workflow.

## Remix

Copy this directory into its own project. Keep the existing `spacefast.config.ts`, `sp/`, `browser/`, package manifest and lockfile together. The server actions and table access rules live in [sp/data.ts](sp/data.ts), the React island in [browser/App.tsx](browser/App.tsx), and the styling in [sp/app/style.css](sp/app/style.css).

> Adapt Orbit for my sales team. Ask me for our pipeline stages, currency and contact fields. Keep editor-only read access and all writes inside validated SpacePress mutations. Preserve existing activity. Update the forms and sample records together. Exercise editing, stage changes and reload in a disposable local workspace before sharing the app.

## Verify

Run `pnpm typecheck` in this directory. From the examples repository root, run `node scripts/apps/run.mjs crm` after installing the shared browser harness. It uses a fresh WordPress site and verifies the main workflow and access rules.

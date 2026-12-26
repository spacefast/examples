# Tandem

A private support inbox for a bicycle workshop. One Space serves one team. Customers sign in to ask a question, see previous replies and follow up on a resolved request. Support staff can claim requests, leave internal notes, reply and resolve or reopen a conversation.

![Tandem inbox](../.github/examples/support/desktop.png)

## Run locally

Use Node.js 24 or newer, pnpm and Spacefast CLI 0.19.0.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
npx --yes spacefast@0.19.0 dev
```

The [SpacePress config](spacepress.config.ts) sets the site name and colors. After changing the data model or actions, run `pnpm generate` and review the client types and migrations in `sp/_generated`.

Open the local address and sign in. Use the local WordPress administrator for the team inbox and separate subscriber accounts for customers. In a new inbox, **Load sample requests** creates eight fictional requests for staff to try. These persist in the current Space, have no customer login and can be resolved like other requests. Only load them in a demo Space.

## Access and workflow

| Visitor | What they can do |
| --- | --- |
| Signed out | Search published help articles and open the sign-in link. |
| Signed-in customer | Open a request, read their own conversations and reply. A reply reopens a resolved request. |
| Editor or administrator | Read the entire inbox, take or release an assignment, reply, add private notes, resolve and reopen requests. Edit and publish workshop help. |

Use **All requests** to filter by status or assignment. Search matches the ticket fields, including customer name, subject and latest public message preview. The inbox and conversation each load 40 rows at a time. SpacePress Live updates the inbox and conversation as other people work. **Refresh inbox** asks SpacePress to check again immediately. New arrivals leave the current conversation and its unsent draft open. Switching requests, changing filters or reloading the page clears drafts. Messages stay in the app. No notifications or external email are sent.

[The server](sp/data.ts) takes the customer ID and staff role from the signed-in session. A customer can read only tickets they opened. Each message references a ticket with `f.ref(tickets)`. The message read rule checks that ticket’s owner and excludes staff notes for customers, even when a client requests every message. Notes never replace the public preview. Direct writes to both tables are disabled. The mutations run with the caller’s permissions and validate the requested change. Opening a request and posting a message reuse the submission ID for an unchanged retry in the same form.

[The React island](browser/App.tsx) uses `useLive` for the filtered ticket list, selected ticket and messages. The generated client checks the input to each `useMutation` call. Tandem uses Base UI for the new-request dialog, assignment and inbox filters. Update its branding, [the stylesheet](sp/app/style.css) and the sample conversations together when adapting the app. Publish this directory as a complete SpacePress project. Configure sign-in and assign trusted staff the editor role before accepting real requests.

## Publish workshop help

Follow **Workshop help** from the workspace guide or open `/help/`. Editors can choose **Load sample articles** on an empty site. This publishes two articles and saves a fitting appointment article as a draft. The examples are independent of ticket contents.

Open **Workshop help** in the SpacePress admin to write an article in Gutenberg, give it a summary, and publish it when ready. The public list, search results and article pages show published articles only. SpacePress keeps revisions and lets editors stage changes. The [article collection](sp/help.ts) maps to `content/help/*.md` for teams that use [content sync](https://spacepress.dev/docs/integrations/markdown-sync).

## Verify the workflow

From the repository root, run `node scripts/apps/run.mjs support` with the [local app harness](../scripts/apps/run.mjs) installed. It exercises intake, staff replies and notes, assignment, resolution, customer follow-up, cross-account isolation and persisted state using disposable WordPress accounts. The test waits for changes to appear in a second session and checks that neither a raw table write nor a revision restore can bypass the mutations. The [mobile view](../.github/examples/support/mobile.png) opens the selected conversation separately from the inbox.

Editors can read the [workspace counts](sp/overview.ts) in the guide, the SpacePress admin dashboard or the `workspaceSummary` ability. The summary returns counts only.

Edit the [public workspace guide](sp/app/guide/page.md) in Gutenberg when you change the workflow.

## Remix prompt

> Adapt Tandem for my repair shop. Ask for the shop name, what we repair and the details we need to quote a job. Keep the existing SpacePress session rules and private notes. Add the intake fields to the ticket table, mutation, form and conversation header. Update the sample requests to match the shop. Test a customer and staff conversation and verify a second customer cannot read it.

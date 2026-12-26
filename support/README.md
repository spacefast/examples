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

Open the local address and sign in. Use the local WordPress administrator for the team inbox and separate subscriber accounts for customers. In a new inbox, **Load sample requests** creates eight fictional requests for staff to try. These persist in the current Space, have no customer login and can be resolved like other requests. Only load them in a demo Space.

## Access and workflow

| Visitor | What they can do |
| --- | --- |
| Signed out | Open the sign-in link. |
| Signed-in customer | Open a request, read their own conversations and reply. A reply reopens a resolved request. |
| Editor or administrator | Read the entire inbox, take or release an assignment, reply, add private notes, resolve and reopen requests. |

Use **All requests** to filter by status or assignment. Search matches the ticket fields, including customer name, subject and latest public message preview. The inbox and conversation each load 40 rows at a time. Use **Refresh inbox** to see replies from other sessions. New arrivals leave the current conversation and its unsent draft open. Switching requests, changing filters or reloading the page clears drafts. Messages stay in the app. No notifications or external email are sent.

[The server](sp/data.ts) takes the customer ID and staff role from the signed-in session. Customers can read only their own ticket rows. Messages have no direct table access. The conversation query first loads a ticket with the caller’s permissions, then filters out internal notes for customers. Notes never replace the public preview. All writes go through mutations. Opening a request and posting a message reuse the submission ID for an unchanged retry in the same form.

[The React island](browser/App.tsx) uses Base UI for the new-request dialog, assignment and inbox filters. Update its branding, [the stylesheet](sp/app/style.css) and the sample conversations together when adapting the app. Publish this directory as a complete SpacePress project. Configure sign-in and assign trusted staff the editor role before accepting real requests.

## Verify the workflow

From the repository root, run `node scripts/apps/run.mjs support` with the [local app harness](../scripts/apps/run.mjs) installed. It exercises intake, staff replies and notes, assignment, resolution, customer follow-up, cross-account isolation and persisted state using disposable WordPress accounts. The [mobile view](../.github/examples/support/mobile.png) opens the selected conversation separately from the inbox.

Edit the [public workspace guide](sp/app/guide/page.md) in Gutenberg when you change the workflow.

## Remix prompt

> Adapt Tandem for my repair shop. Ask for the shop name, what we repair and the details we need to quote a job. Keep the existing SpacePress session rules and private notes. Add the intake fields to the ticket table, mutation, form and conversation header. Update the sample requests to match the shop. Test a customer and staff conversation and verify a second customer cannot read it.

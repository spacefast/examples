# Folio

A small studio’s invoice ledger. Keep a client directory, prepare itemized USD invoices, print a PDF for the client and record payments already received. One Space holds one shared ledger. Editors and administrators manage all its records. Guests and subscribers have no access to the data.

## Start locally

Use Node.js 24 or newer and pnpm. In this directory run

```sh
pnpm install --frozen-lockfile
pnpm typecheck
npx --yes spacefast@0.19.0 dev
```

Open the local address and sign in as an editor or administrator. Choose **Load sample invoices** on an empty ledger to try seven fictional invoices and their payments, or add your own first client. Sample invoices are persistent. Use the archive button to move one out of the active ledger and the Archived filter to restore it.

## Invoice a client

1. Open **Clients**, choose **New client** and save a billing contact. Choose **New invoice** next to their name.
2. Enter a unique invoice number, issue and due dates, business details and one or more lines. Quantities are whole units. A rate is a dollar amount with up to two decimals. The server calculates the total in cents.
3. Choose **Save draft** to keep editing. Choose **Issue invoice** once the amounts and addresses are final. Issued invoices preserve their billing details even if the client changes later.
4. Choose **Print / PDF** and save the document as a PDF in your browser. The ledger, controls and private activity history stay off the printed page.
5. Choose **Record payment** for each payment received. Enter the amount, date and an optional reference. Partial payments reduce the balance. A full payment closes it. This app never charges a card, transfers money or sends email.

Invoice dates use UTC calendar days. Rate, quantity and document limits are in `sp/data.ts`. Check with an accountant before adapting the template for local tax rules, invoice numbering or statutory corrections. The example has no tax engine, discounts, refunds, foreign currencies or external accounting synchronization.

## How it works

SpacePress links invoices to clients and activity entries to invoices with `f.ref`. Each invoice keeps its original billing details in `f.group` fields and its line items in a bounded `f.repeater`. The table rules in `sp/data.ts` disable direct API writes. Editor actions run with the caller’s permissions. Each save, payment or archive decision advances the invoice revision and appends an activity record in the same transaction. The unique invoice and revision pair prevents two edits based on the same balance from both committing.

The browser uses the generated schema and types with `spacepress/client`. The `useMutation` hooks track pending writes. A `useLive` subscription watches the newest activity entry and refreshes the ledger when another editor changes an invoice. Open forms keep their contents until the editor saves or closes them. Use **Refresh ledger** for changes to the client directory alone.

The browser pages through invoices and clients separately by descending ID in batches of 100 and filters them locally, which fits a small studio. If the ledger fails to reload after a save, choose **Try again** to reload the saved record before printing or editing. This retries the read without resubmitting the invoice or payment.

Open **Receivables** in SpacePress Admin at `/wp-admin/new/screens/receivables` to review the next 100 unpaid issued invoices, oldest due first. The read-only DataViews screen shows 20 rows per page. Its query in `sp/receivables.ts` pages through active issued invoices using a cursor, skips fully paid invoices and subtracts paid cents from total cents before formatting the USD balance. It can scan the whole ledger when few invoices remain unpaid. Return to Folio to record payments.

Two read-only abilities are discoverable by agents with editor or administrator access. `workspaceSummary` supplies the dashboard and guide with draft, issued and archived counts. `unpaidInvoices` supplies only the internal numeric invoice ID, due date and outstanding balance. Customer names, addresses, user-entered invoice numbers and notes stay out of both results. After changing the schema or actions, run `pnpm generate` and `pnpm typecheck` to update and verify the browser contract.

The WordPress page mounts a React 19 island. Change the Base UI forms in `browser/Forms.tsx`, the invoice layout in `browser/App.tsx` and the responsive and print styles in `sp/app/style.css`. Keep prices as integer cents across the boundary.

To run the Playwright flow from the examples repository root after installing the app dependencies

```sh
pnpm --dir scripts/apps install --frozen-lockfile
pnpm --dir scripts/apps exec playwright install chromium
node scripts/apps/run.mjs invoicing
```

Edit the [public workspace guide](sp/app/guide/page.md) in Gutenberg when you change the workflow.

## Remix prompt

> Adapt Folio for a photography studio. Ask for the business details and standard payment terms. Add a reusable list of session packages and let an editor copy one into an invoice as editable line items. Keep issued documents unchanged, all amounts in cents, the SpacePress editor access rules and the printable invoice. Verify a deposit, a final payment and a reload against local WordPress.

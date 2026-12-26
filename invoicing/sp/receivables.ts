import { query } from "spacepress";
import { adminScreen } from "spacepress/admin";

export const unpaidInvoices = query({ access: "editor", agents: true }, async ({ db }) => {
  const rows: { id: number; due: string; balance: string }[] = [];
  // Compare integer cents before formatting. Fully paid rows never take a place in the first 100.
  let cursor: string | null = null;
  while (rows.length < 100) {
    const page = await db.invoices.paginate({
      columns: { id: true, due: true, total: true, paid: true },
      where: { draft: false, archived: false },
      orderBy: { due: "asc", id: "asc" },
      limit: 100,
      cursor,
    });
    for (const bill of page.rows) {
      const cents = bill.total - bill.paid;
      if (cents > 0) {
        rows.push({
          id: bill.id,
          due: bill.due,
          balance: (cents / 100).toFixed(2),
        });
        if (rows.length === 100) break;
      }
    }
    if (!page.cursor) break;
    cursor = page.cursor;
  }
  return { rows };
});

export const receivables = adminScreen({
  title: "Receivables",
  description: "The first 100 unpaid invoices by due date. Record payments in Folio.",
  access: "editor",
  classic: false,
  view: {
    action: unpaidInvoices,
    items: "rows",
    fields: {
      id: { label: "Invoice ID", type: "integer" },
      due: { label: "Due date" },
      balance: { label: "Balance (USD)" },
    },
    layout: {
      type: "table",
      titleField: "id",
      fields: ["due", "balance"],
      sort: { field: "due", direction: "asc" },
      perPage: 20,
    },
  },
});

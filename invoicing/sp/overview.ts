import { query } from "spacepress";
import { db } from "spacepress/server";
import { adminDashboard, adminWidget } from "spacepress/admin";

export async function readSummary() {
  return {
    drafts: await db.invoices.count({ where: { archived: false, draft: true } }),
    issued: await db.invoices.count({ where: { archived: false, draft: false } }),
    archived: await db.invoices.count({ where: { archived: true } }),
  };
}

// The dashboard counts and receivables list are both read-only editor abilities.
export const workspaceSummary = query({ access: "editor", agents: true }, async () => {
  return await readSummary();
});

export const workspaceMetrics = adminWidget({
  title: "Invoice ledger",
  access: "editor",
  action: workspaceSummary,
  display: "metrics",
  metrics: [
    { label: "Active drafts", path: "drafts" },
    { label: "Active invoices", path: "issued" },
    { label: "Archived", path: "archived" },
  ],
  width: 3,
});

export const workspaceDashboard = adminDashboard({
  title: "Invoice ledger",
  access: "editor",
  widgets: [workspaceMetrics],
});

import { query } from "spacepress";
import { db } from "spacepress/server";
import { adminDashboard, adminWidget } from "spacepress/admin";

export async function readSummary() {
  return {
    open: await db.tickets.count({ where: { resolved: false } }),
    unassigned: await db.tickets.count({ where: { resolved: false, assigneeId: 0 } }),
    resolved: await db.tickets.count({ where: { resolved: true } }),
  };
}

// Only the aggregate is discoverable by agents. The action checks the caller’s role.
export const workspaceSummary = query({ access: "editor", agents: true }, async () => {
  return await readSummary();
});

export const workspaceMetrics = adminWidget({
  title: "Support queue",
  access: "editor",
  action: workspaceSummary,
  display: "metrics",
  metrics: [
    { label: "Open requests", path: "open" },
    { label: "Unassigned", path: "unassigned" },
    { label: "Resolved", path: "resolved" },
  ],
  width: 3,
});

export const workspaceDashboard = adminDashboard({
  title: "Support queue",
  access: "editor",
  widgets: [workspaceMetrics],
});

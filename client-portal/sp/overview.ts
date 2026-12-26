import { query } from "spacepress";
import { db } from "spacepress/server";
import { adminDashboard, adminWidget } from "spacepress/admin";

export async function readSummary() {
  return {
    pending: await db.deliveries.count({ where: { outcome: "pending" } }),
    changes: await db.deliveries.count({ where: { outcome: "changes" } }),
    approved: await db.deliveries.count({ where: { outcome: "approved" } }),
  };
}

// Only the aggregate is discoverable by agents. The action checks the caller’s role.
export const workspaceSummary = query({ access: "editor", agents: true }, async () => {
  return await readSummary();
});

export const workspaceMetrics = adminWidget({
  title: "Proof reviews",
  access: "editor",
  action: workspaceSummary,
  display: "metrics",
  metrics: [
    { label: "Awaiting review", path: "pending" },
    { label: "Changes requested", path: "changes" },
    { label: "Approved", path: "approved" },
  ],
  width: 3,
});

export const workspaceDashboard = adminDashboard({
  title: "Proof reviews",
  access: "editor",
  widgets: [workspaceMetrics],
});

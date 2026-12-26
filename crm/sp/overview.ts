import { query } from "spacepress";
import { db } from "spacepress/server";
import { adminDashboard, adminWidget } from "spacepress/admin";

export async function readSummary() {
  return {
    openDeals: await db.deals.count({ where: { stage: { in: ["Qualified", "Proposal", "Review"] } } }),
    inReview: await db.deals.count({ where: { stage: "Review" } }),
    won: await db.deals.count({ where: { stage: "Won" } }),
  };
}

// Only the aggregate is discoverable by agents. The action checks the caller’s role.
export const workspaceSummary = query({ access: "editor", agents: true }, async () => {
  return await readSummary();
});

export const workspaceMetrics = adminWidget({
  title: "Sales pipeline",
  access: "editor",
  action: workspaceSummary,
  display: "metrics",
  metrics: [
    { label: "Open deals", path: "openDeals" },
    { label: "In review", path: "inReview" },
    { label: "Won", path: "won" },
  ],
  width: 3,
});

export const workspaceDashboard = adminDashboard({
  title: "Sales pipeline",
  access: "editor",
  widgets: [workspaceMetrics],
});

import { query } from "spacepress";
import { db } from "spacepress/server";
import { adminDashboard, adminWidget } from "spacepress/admin";

export async function readSummary() {
  const now = Math.floor(Date.now() / 3600000);
  return {
    open: await db.slots.count({ where: { hour: { gt: now }, state: "open" } }),
    booked: await db.slots.count({ where: { hour: { gt: now }, state: "booked" } }),
    closed: await db.slots.count({ where: { hour: { gt: now }, state: "closed" } }),
  };
}

// Only the aggregate is discoverable by agents. The action checks the caller’s role.
export const workspaceSummary = query({ access: "editor", agents: true }, async () => {
  return await readSummary();
});

export const workspaceMetrics = adminWidget({
  title: "Upcoming studio hours",
  access: "editor",
  action: workspaceSummary,
  display: "metrics",
  metrics: [
    { label: "Available", path: "open" },
    { label: "Reserved", path: "booked" },
    { label: "Closed", path: "closed" },
  ],
  width: 3,
});

export const workspaceDashboard = adminDashboard({
  title: "Upcoming studio hours",
  access: "editor",
  widgets: [workspaceMetrics],
});

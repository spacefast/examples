import { query } from "spacepress";
import { db } from "spacepress/server";
import { adminDashboard, adminWidget } from "spacepress/admin";

export async function readSummary() {
  return {
    active: await db.projects.count({ where: { archived: false } }),
    todo: await db.tasks.count({ where: { project: { archived: false }, stage: "todo" } }),
    doing: await db.tasks.count({ where: { project: { archived: false }, stage: "doing" } }),
  };
}

// Only the aggregate is discoverable by agents. The action checks the caller’s role.
export const workspaceSummary = query({ access: "editor", agents: true }, async () => {
  return await readSummary();
});

export const workspaceMetrics = adminWidget({
  title: "Active projects",
  access: "editor",
  action: workspaceSummary,
  display: "metrics",
  metrics: [
    { label: "Projects", path: "active" },
    { label: "Tasks to start", path: "todo" },
    { label: "In progress", path: "doing" },
  ],
  width: 3,
});

export const workspaceDashboard = adminDashboard({
  title: "Active projects",
  access: "editor",
  widgets: [workspaceMetrics],
});

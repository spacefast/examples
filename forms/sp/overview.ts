import { query } from "spacepress";
import { db } from "spacepress/server";
import { adminDashboard, adminWidget } from "spacepress/admin";

export async function readSummary() {
  return {
    forms: await db.questionnaires.count(),
    accepting: await db.editions.count({ where: { live: true } }),
    responses: await db.submissions.count(),
  };
}

// Only the aggregate is discoverable by agents. The action checks the caller’s role.
export const workspaceSummary = query({ access: "editor", agents: true }, async () => {
  return await readSummary();
});

export const workspaceMetrics = adminWidget({
  title: "Response overview",
  access: "editor",
  action: workspaceSummary,
  display: "metrics",
  metrics: [
    { label: "Forms", path: "forms" },
    { label: "Accepting responses", path: "accepting" },
    { label: "Responses", path: "responses" },
  ],
  width: 3,
});

export const workspaceDashboard = adminDashboard({
  title: "Response overview",
  access: "editor",
  widgets: [workspaceMetrics],
});

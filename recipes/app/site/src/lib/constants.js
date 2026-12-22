// Workflow lanes, in board order.
export const COLUMNS = [
  { id: "backlog", name: "Backlog" },
  { id: "todo", name: "To do" },
  { id: "in_progress", name: "In progress" },
  { id: "review", name: "In review" },
  { id: "done", name: "Done" },
];

export const PRIORITIES = {
  urgent: { id: "urgent", name: "Urgent", rank: 0 },
  high: { id: "high", name: "High", rank: 1 },
  medium: { id: "medium", name: "Medium", rank: 2 },
  low: { id: "low", name: "Low", rank: 3 },
};

export const PRIORITY_ORDER = ["urgent", "high", "medium", "low"];

export const LABELS = {
  design: { id: "design", name: "Design" },
  frontend: { id: "frontend", name: "Frontend" },
  backend: { id: "backend", name: "Backend" },
  bug: { id: "bug", name: "Bug" },
  research: { id: "research", name: "Research" },
  growth: { id: "growth", name: "Growth" },
  infra: { id: "infra", name: "Infra" },
};

export const LABEL_ORDER = [
  "design",
  "frontend",
  "backend",
  "bug",
  "research",
  "growth",
  "infra",
];

import { f, table } from "spacepress";

// Everyone admitted to this Space can read the board. Only the actions in tasks.ts write.
export const tasks = table(
  {
    title: f.text().min(1).max(140),
    stage: f.select(["todo", "doing", "done"]).default("todo"),
  },
  { access: { read: "anyone", create: false, update: false, delete: false } },
);

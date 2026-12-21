import { mutation, query } from "spacepress";
import { HttpError } from "spacepress/server";

function taskTitle(value: string) {
  const title = value.trim();
  if (!title || title.length > 140) {
    throw new HttpError(422, "invalid_input", "Use 1 to 140 characters.", "/title");
  }
  return title;
}

export const listTasks = query({ access: "anyone" }, async ({ db }) => {
  return await db.tasks.list({
    columns: { id: true, stage: true, title: true },
    orderBy: { id: "desc" },
  });
});

export const addTask = mutation(
  { access: "editor" },
  async ({ db }, { title }: { title: string }) => {
    const task = await db.system.tasks.create({ title: taskTitle(title), stage: "todo" });
    return { id: task.id, title: task.title, stage: task.stage };
  },
);

export const renameTask = mutation(
  { access: "editor" },
  async ({ db }, { id, title }: { id: number; title: string }) => {
    const task = await db.system.tasks.update(id, { title: taskTitle(title) });
    return { id: task.id, title: task.title, stage: task.stage };
  },
);

export const moveTask = mutation(
  { access: "editor" },
  async ({ db }, { id, stage }: { id: number; stage: "todo" | "doing" | "done" }) => {
    const task = await db.system.tasks.update(id, { stage });
    return { id: task.id, title: task.title, stage: task.stage };
  },
);

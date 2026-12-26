import { f, mutation, query, table } from "spacepress";
import { HttpError } from "spacepress/server";

// One Space is one team. Editors can read the team's plan; writes go through the actions below.
export const projects = table(
  {
    title: f.text().max(100),
    summary: f.text({ multiline: true }).max(400),
    archived: f.boolean().default(false),
    revision: f.integer().default(1),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
);

export const tasks = table(
  {
    project: f.ref(projects),
    title: f.text().max(140),
    area: f.text().max(60),
    owner: f.text().max(80),
    details: f.text({ multiline: true }).max(3000),
    stage: f.select(["todo", "doing", "done"]),
    // Civil days since 1970-01-01. Everyone sees the same start and due dates.
    startDay: f.integer(),
    dueDay: f.integer(),
    revision: f.integer().default(1),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
).index(["project"]);

export const messages = table(
  {
    task: f.ref(tasks),
    authorId: f.integer(),
    authorName: f.text().max(250),
    body: f.text({ multiline: true }).max(2000),
    sentAt: f.timestamp().defaultNow(),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
).index(["task"]);

function required(text: string, limit: number, label: string) {
  const clean = text.trim();
  if (!clean || clean.length > limit) {
    throw new HttpError(422, "invalid_input", `Enter a ${label} of 1 to ${limit} characters.`);
  }
  return clean;
}

function checkRevision(actual: number, expected: number) {
  if (actual !== expected) {
    throw new HttpError(409, "changed", "This record has changed. Close it and refresh the plan before editing.");
  }
}

function checkDates(start: number, end: number) {
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 10957 || end > 47481 || end < start) {
    throw new HttpError(422, "invalid_dates", "Choose dates from 2000 to 2099 with the due date on or after the start.");
  }
}

export const projectList = query(
  { access: "editor", agents: false },
  async ({ db }, { offset }: { offset: number }) => {
    return await db.projects.list({ orderBy: { id: "desc" }, limit: 100, offset });
  },
);

export const taskList = query(
  { access: "editor", agents: false },
  async ({ db }, { project, offset }: { project: number; offset: number }) => {
    return await db.tasks.list({ where: { project }, orderBy: { id: "asc" }, limit: 100, offset });
  },
);

export const conversation = query(
  { access: "editor", agents: false },
  async ({ db }, { task, offset }: { task: number; offset: number }) => {
    return await db.messages.list({ where: { task }, orderBy: { id: "asc" }, limit: 100, offset });
  },
);

export const saveProject = mutation(
  { access: "editor", agents: false },
  async ({ db }, input: { id: number; title: string; summary: string; archived: boolean; revision: number }) => {
    const title = required(input.title, 100, "project name");
    const summary = input.summary.trim();
    if (summary.length > 400) throw new HttpError(422, "invalid_input", "Use up to 400 characters for the project brief.");
    if (input.id === 0) return await db.system.projects.create({ title, summary });
    const project = await db.projects.get(input.id);
    if (!project) throw new HttpError(404, "not_found", "Project not found.");
    checkRevision(project.revision, input.revision);
    return await db.system.projects.update(project.id, {
      title, summary, archived: input.archived, revision: project.revision + 1,
    });
  },
);

export const saveTask = mutation(
  { access: "editor", agents: false },
  async ({ db }, input: {
    id: number;
    project: number;
    title: string;
    area: string;
    owner: string;
    details: string;
    stage: "todo" | "doing" | "done";
    startDay: number;
    dueDay: number;
    revision: number;
  }) => {
    const project = await db.projects.get(input.project);
    if (!project) throw new HttpError(404, "not_found", "Project not found.");
    if (project.archived) throw new HttpError(409, "archived", "Restore the project before changing its tasks.");
    checkDates(input.startDay, input.dueDay);
    if (input.owner.trim().length > 80 || input.details.trim().length > 3000) {
      throw new HttpError(422, "invalid_input", "Use up to 80 characters for the owner and 3,000 for notes.");
    }
    const fields = {
      title: required(input.title, 140, "task name"),
      area: required(input.area, 60, "workstream"),
      owner: input.owner.trim(),
      details: input.details.trim(),
      stage: input.stage,
      startDay: input.startDay,
      dueDay: input.dueDay,
    };
    if (input.id === 0) return await db.system.tasks.create({ project: project.id, ...fields });
    const task = await db.tasks.get(input.id);
    if (!task || task.project !== project.id) throw new HttpError(404, "not_found", "Task not found in this project.");
    checkRevision(task.revision, input.revision);
    return await db.system.tasks.update(task.id, { ...fields, revision: task.revision + 1 });
  },
);

export const postComment = mutation(
  { access: "editor", agents: false },
  async ({ db, user }, { task, body }: { task: number; body: string }) => {
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    const row = await db.tasks.get(task);
    if (!row) throw new HttpError(404, "not_found", "Task not found.");
    const project = await db.projects.get(row.project);
    if (!project || project.archived) throw new HttpError(409, "archived", "The project is archived.");
    return await db.system.messages.create({
      task, body: required(body, 2000, "comment"), authorId: user.id, authorName: user.name,
    });
  },
);

export const addSample = mutation(
  { access: "editor", agents: false },
  async (ctx, { today }: { today: number }) => {
    checkDates(today - 5, today + 10);
    return await ctx.once("harbor-design-week", async () => {
      const project = await ctx.db.system.projects.create({
        title: "Harbor Design Week",
        summary: "A week of open studios, waterfront installations and neighborhood walks.",
      });
      const schedule: { title: string; area: string; owner: string; start: number; end: number; stage: "todo" | "doing" | "done"; details: string }[] = [
        { title: "Map the walking route", area: "Wayfinding", owner: "Dara Lin", start: -5, end: -3, stage: "done", details: "Check accessible crossings between Pier 6 and the old sail loft." },
        { title: "Approve sign artwork", area: "Wayfinding", owner: "Tess Bell", start: -3, end: -1, stage: "done", details: "Get the final print proof approved by the studios." },
        { title: "Install pier markers", area: "Wayfinding", owner: "Dara Lin", start: 0, end: 3, stage: "doing", details: "Collect the weatherproof markers and meet the crew at Pier 6." },
        { title: "Confirm studio hours", area: "Program", owner: "Sol Reed", start: -5, end: -2, stage: "done", details: "Cross-check the schedule with every venue." },
        { title: "Book workshop hosts", area: "Program", owner: "Mara Ames", start: -2, end: 2, stage: "doing", details: "Arrange a letterpress workshop and a screen printing demo." },
        { title: "Print pocket guides", area: "Program", owner: "Tess Bell", start: 3, end: 6, stage: "todo", details: "Deliver 600 folded guides to the welcome desk." },
        { title: "Photograph open studios", area: "Press & outreach", owner: "Mara Ames", start: -4, end: -1, stage: "done", details: "Choose one landscape photo per studio." },
        { title: "Write the press preview", area: "Press & outreach", owner: "Sol Reed", start: -1, end: 3, stage: "doing", details: "Include opening hours, directions and a link to the route." },
        { title: "Send the visitor guide", area: "Press & outreach", owner: "Mara Ames", start: 4, end: 7, stage: "todo", details: "Check the mobile layout and sign off the email with the team." },
        { title: "Host the launch walk", area: "Press & outreach", owner: "Dara Lin", start: 8, end: 8, stage: "todo", details: "Meet outside the Maritime Museum at 10 am." },
      ];
      for (const row of schedule) {
        await ctx.db.system.tasks.create({
          project: project.id, title: row.title, area: row.area, owner: row.owner, details: row.details,
          startDay: today + row.start, dueDay: today + row.end, stage: row.stage,
        });
      }
      return { id: project.id };
    });
  },
);

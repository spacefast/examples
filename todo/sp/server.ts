import { cron, f, job, mutation, query, type KindRow } from "spacepress";
import { adminDashboard, adminScreen, adminWidget, item } from "spacepress/admin";
import { db, HttpError } from "spacepress/server";
import {
  TODO_BUCKET_KINDS,
  appendBucketUnique,
  asBoardGroup,
  asBucketKind,
  asOptionalPriority,
  asOptionalStatusSlug,
  asPriority,
  asStatusSlug,
  asVisibility,
  BUCKET_KIND_COLORS,
  bucketIdsForKind,
  computeNextOccurrenceIso,
  computeScheduleDelaySeconds,
  computeSnoozeIso,
  computeTodoViewCounts,
  findBucketBySlug,
  normalizeOptionalText,
  normalizeOptionalUrl,
  normalizeTaskTitle,
  parseDateInputToIso,
  parseIdCsv,
  removeBucketId,
  replaceKindBucket,
  replaceStatusBucket,
  statusBucketIds,
  toTodoBucket,
  toTodoTask,
  type TodoBucket,
  type TodoChecklistItem,
  type TodoStatusSlug,
} from "./lib/todo";

type Task = KindRow<"tasks">;

export async function loadBuckets(): Promise<TodoBucket[]> {
  const buckets: TodoBucket[] = [];
  const limit = 200;
  for (let offset = 0; ; offset += limit) {
    const rows = await db.system.buckets.list({ orderBy: { sortOrder: "asc" }, limit, offset });
    for (const row of rows) buckets.push(toTodoBucket(row));
    if (rows.length < limit) return buckets;
  }
}

export async function loadVisibleTasks(): Promise<Task[]> {
  const tasks: Task[] = [];
  const limit = 250;
  for (let offset = 0; ; offset += limit) {
    const rows = await db.tasks.list({ orderBy: { updatedAt: "desc" }, limit, offset });
    for (const row of rows) tasks.push(row);
    if (rows.length < limit) return tasks;
  }
}

function requireColumn(buckets: TodoBucket[], slug: string): TodoBucket {
  const bucket = findBucketBySlug(buckets, slug);
  if (!bucket || bucket.kind !== "status" || bucket.parent === 0) {
    throw new HttpError(422, "invalid_input", "Choose an existing status column.", "/statusBucket");
  }
  return bucket;
}

// Older compilers omit the seed files. Only fill missing groups and columns.
export const setupWorkspace = mutation({ access: "authenticated" }, async () => {
  const existing = await loadBuckets();
  for (const value of TODO_BUCKET_KINDS) {
    const kind = asBucketKind(value);
    if (!kind) continue;
    const parent =
      findBucketBySlug(existing, kind) ??
      (await db.buckets.create({
        name: kind,
        slug: kind,
        kind,
        sortOrder: 0,
      }));
    if (kind !== "status") continue;
    let sortOrder = 0;
    for (const name of ["Inbox", "Now", "Follow-up", "Later"]) {
      sortOrder += 1;
      const slug = name.toLowerCase();
      if (!findBucketBySlug(existing, slug)) {
        await db.buckets.create({ name, slug, kind: "status", parent: parent.id, sortOrder });
      }
    }
  }
  return { ready: true };
});

function parseOptionalInt(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = typeof value === "number" ? value : Number.parseInt(value, 10);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

function requireTaskId(raw: number | string): number {
  const taskId = parseOptionalInt(raw);
  if (taskId === null) throw new HttpError(422, "invalid_input", "Valid task id required.", "/id");
  return taskId;
}

async function requireTask(raw: number | string) {
  const task = await db.tasks.get(requireTaskId(raw));
  if (!task) throw new HttpError(404, "not_found", "Task not found.");
  return task;
}

/** `bucketIds` moved to the status bucket named `slug`, or unchanged when that bucket is missing. */
function withStatus(bucketIds: number[], buckets: TodoBucket[], slug: TodoStatusSlug): number[] {
  const bucket = findBucketBySlug(buckets, slug);
  return bucket ? replaceStatusBucket(bucketIds, statusBucketIds(buckets), bucket.id) : bucketIds;
}

/** A form's Action URL: null when blank, a 422 when it is not http(s). */
function cleanActionUrl(raw: string | null | undefined): string | null {
  const text = normalizeOptionalText(raw);
  const url = normalizeOptionalUrl(text);
  if (text !== null && url === null) {
    throw new HttpError(422, "invalid_input", "Action URL must start with http:// or https://.", "/url");
  }
  return url;
}

// Runs via Action Scheduler when a task's scheduledAt arrives (delayed enqueue).
export const promoteScheduledTask = job({ retries: 3 }, async (_ctx, { taskId }: { taskId: number }) => {
  if (!Number.isInteger(taskId) || taskId <= 0) return;
  const task = await db.system.tasks.get(taskId);
  if (!task || task.completedAt !== null || task.scheduledAt === null) return;
  if (new Date(task.scheduledAt).getTime() > Date.now() + 60_000) return;

  const allBuckets = await loadBuckets();
  await db.system.tasks.update(task.id, {
    bucketIds: withStatus(task.bucketIds, allBuckets, asStatusSlug(task.pendingBucket, "now")),
    scheduledAt: null,
  });
});

// Safety-net sweep every 15 minutes for any scheduled task whose due time passed.
export const sweepScheduledTasks = cron("*/15 * * * *", async () => {
  const nowIso = new Date().toISOString();
  const open = await db.system.tasks.list({
    where: { completedAt: { isNull: true }, scheduledAt: { isNotNull: true } },
    limit: 200,
  });
  for (const task of open) {
    if (task.scheduledAt && task.scheduledAt <= nowIso) {
      await promoteScheduledTask.enqueue({ taskId: task.id }, { key: `promote-task-${task.id}` });
    }
  }
});

async function enqueueScheduleIfNeeded(taskId: number, scheduledAt: string | null): Promise<void> {
  if (!scheduledAt) return;
  const delay = computeScheduleDelaySeconds(scheduledAt, Date.now());
  await promoteScheduledTask.enqueue(
    { taskId },
    { delay, key: `promote-task-${taskId}-${scheduledAt.slice(0, 10)}` },
  );
}

async function runCompletionSideEffects(task: Task, allowRecurrence: boolean): Promise<void> {
  const nowIso = new Date().toISOString();
  const allBuckets = await loadBuckets();
  const statusIds = statusBucketIds(allBuckets);

  await db.tasks.update(task.id, {
    completedAt: nowIso,
    scheduledAt: null,
    // The next occurrence carries the repeat, so reopening this one can't start a second series.
    recurringDays: 0,
  });

  // 1. Spawn the next recurring occurrence when configured (kept out of active target status until due).
  if (allowRecurrence && task.recurringDays > 0) {
    const destSlug = asStatusSlug(task.pendingBucket, "now");
    const destBucket = findBucketBySlug(allBuckets, destSlug);
    const laterBucket = findBucketBySlug(allBuckets, "later");
    let nextBuckets = destBucket ? removeBucketId(task.bucketIds, destBucket.id) : [...task.bucketIds];
    if (laterBucket) {
      nextBuckets = replaceStatusBucket(nextBuckets, statusIds, laterBucket.id);
    }
    const resetChecklist: TodoChecklistItem[] = (task.checklist ?? []).map((entry) => ({
      label: entry.label,
      done: false,
    }));
    const nextScheduledAt = computeNextOccurrenceIso(nowIso, task.recurringDays);
    const created = await db.system.tasks.create({
      ownerId: task.ownerId,
      title: task.title,
      notes: task.notes,
      details: task.details,
      url: task.url,
      priority: task.priority,
      visibility: task.visibility,
      assigneeId: task.assigneeId,
      checklist: resetChecklist,
      bucketIds: nextBuckets,
      scheduledAt: nextScheduledAt,
      pendingBucket: destSlug,
      recurringDays: task.recurringDays,
      status: "published",
    });
    await enqueueScheduleIfNeeded(created.id, nextScheduledAt);
  }

  // The scoped update above authorized this completion. Dependents can be private
  // to other people. Release them without exposing their IDs or even their count.
  for (;;) {
    const waiting = await db.system.tasks.list({
      where: { blockedBy: task.id, completedAt: { isNull: true } },
      limit: 100,
    });
    for (const dep of waiting) {
      await db.system.tasks.update(dep.id, {
        blockedBy: null,
        bucketIds: withStatus(dep.bucketIds, allBuckets, asStatusSlug(dep.pendingBucket, "now")),
      });
    }
    // Each batch drops out of the filter as its links are cleared.
    if (waiting.length < 100) break;
  }
}

// HTML forms send strings. The client also sends numeric IDs and counts.
const taskIdInput = { id: f.json<number | string>() };
const taskFields = {
  title: f.text(),
  notes: f.text().optional(),
  url: f.text().optional(),
  priority: f.text().optional(),
  visibility: f.text().optional(),
  assigneeId: f.json<string | number>().optional(),
  statusBucket: f.text().optional(),
  scheduledDate: f.text().optional(),
  recurringDays: f.json<string | number>().optional(),
};

export const createTask = mutation(
  {
    access: "authenticated",
    input: { ...taskFields, paraBucketId: f.json<string | number>().optional() },
  },
  async (ctx, input) => {
    const title = normalizeTaskTitle(input.title ?? "");
    if (title === "") {
      throw new HttpError(422, "invalid_input", "Enter a task title.", "/title");
    }
    if (title.length > 240) {
      throw new HttpError(422, "invalid_input", "Title must be at most 240 characters.", "/title");
    }

    const cleanUrl = cleanActionUrl(input.url);
    const priority = asPriority(input.priority, "none");
    const visibility = asVisibility(input.visibility, "private");
    const assigneeId =
      parseOptionalInt(input.assigneeId) ?? (visibility === "team" && ctx.user ? ctx.user.id : null);
    const scheduledAt = parseDateInputToIso(input.scheduledDate);
    const recurring = parseOptionalInt(input.recurringDays) ?? 0;
    if (recurring < 0 || recurring > 3650) {
      throw new HttpError(
        422,
        "invalid_input",
        "Recurrence must be between 0 and 3650 days.",
        "/recurringDays",
      );
    }

    const allBuckets = await loadBuckets();
    const statusBucket = requireColumn(allBuckets, input.statusBucket ?? "inbox");
    let bucketIds: number[] = [statusBucket.id];
    const paraId = parseOptionalInt(input.paraBucketId);
    if (paraId !== null) {
      bucketIds = appendBucketUnique(bucketIds, paraId);
    }

    const created = await db.tasks.create({
      title,
      notes: normalizeOptionalText(input.notes),
      url: cleanUrl,
      priority,
      visibility,
      assigneeId,
      bucketIds,
      scheduledAt,
      pendingBucket: scheduledAt !== null || recurring > 0 ? "now" : null,
      recurringDays: recurring,
      status: "published",
    });

    await enqueueScheduleIfNeeded(created.id, scheduledAt);
    return { id: created.id, title: created.title };
  },
);

export const toggleTask = mutation({ access: "authenticated", input: taskIdInput }, async (_ctx, { id }) => {
  const task = await requireTask(id);
  if (task.completedAt === null) {
    await runCompletionSideEffects(task, true);
    return { id: task.id, completed: true };
  }

  await db.tasks.update(task.id, { completedAt: null });
  return { id: task.id, completed: false };
});

export const completeAndStopRecurring = mutation(
  { access: "authenticated", input: taskIdInput },
  async (_ctx, { id }) => {
    const task = await requireTask(id);
    await runCompletionSideEffects(task, false);
    return { id: task.id, completed: true };
  },
);

export const moveTaskBucket = mutation(
  { access: "authenticated", input: { ...taskIdInput, statusBucket: f.text() } },
  async (_ctx, { id, statusBucket }) => {
    const taskId = requireTaskId(id);
    const task = await requireTask(taskId);
    const allBuckets = await loadBuckets();
    const target = requireColumn(allBuckets, statusBucket);
    const nextBucketIds = replaceStatusBucket(task.bucketIds, statusBucketIds(allBuckets), target.id);
    await db.tasks.update(task.id, { bucketIds: nextBucketIds, completedAt: null });
    return { id: task.id, statusBucket: target.slug };
  },
);

// Generic Kanban column transition — works for any taxonomy kind (status, project, area, resource),
// priority, or the optional Completed column.
export const moveTaskColumn = mutation(
  {
    access: "authenticated",
    input: {
      ...taskIdInput,
      groupBy: f.text(),
      targetBucketId: f.json<number | string | null>().optional(),
      targetPriority: f.json<string | null>().optional(),
      complete: f.boolean().optional(),
    },
  },
  async (_ctx, input) => {
    const task = await requireTask(input.id);
    if (input.complete === true) {
      if (task.completedAt === null) {
        await runCompletionSideEffects(task, true);
      }
      return { id: task.id, completed: true };
    }

    const group = asBoardGroup(input.groupBy, "status");
    if (group === "priority") {
      const nextPriority = asOptionalPriority(input.targetPriority);
      if (nextPriority === null) {
        throw new HttpError(422, "invalid_input", "Invalid target priority.", "/targetPriority");
      }
      await db.tasks.update(task.id, { priority: nextPriority, completedAt: null });
      return { id: task.id, completed: false };
    }

    const bucketKind = asBucketKind(group);
    if (bucketKind === null) {
      throw new HttpError(422, "invalid_input", "Unsupported board group.", "/groupBy");
    }
    const allBuckets = await loadBuckets();
    const kindIds = bucketIdsForKind(allBuckets, bucketKind);
    const nextBucketId = parseOptionalInt(input.targetBucketId);
    if (nextBucketId !== null && !kindIds.includes(nextBucketId)) {
      throw new HttpError(
        422,
        "invalid_input",
        "Target bucket does not match this board group.",
        "/targetBucketId",
      );
    }
    const nextBucketIds = replaceKindBucket(task.bucketIds, kindIds, nextBucketId);
    await db.tasks.update(task.id, { bucketIds: nextBucketIds, completedAt: null });
    return { id: task.id, completed: false };
  },
);

const checklistTarget = {
  ...taskIdInput,
  index: f.json<number | string>(),
  expectedLabel: f.text().optional(),
  expectedVersion: f.text().optional(),
};

// ChecklistEditor builds the same string from what it shows: a "use client" file can't import it.
function checklistVersion(list: TodoChecklistItem[]): string {
  return list.map((entry) => `${entry.done ? "1" : "0"}:${entry.label.length}:${entry.label}`).join("|");
}

const plainChecklist = (list: TodoChecklistItem[]): TodoChecklistItem[] =>
  list.map((entry) => ({ label: entry.label, done: entry.done }));

/**
 * The task and the index of the checklist item a toggle or remove names. `stale` when the item is
 * gone or the checklist changed since the client last read it.
 */
async function checklistItem(
  id: number | string,
  index: number | string,
  expectedLabel: string | undefined,
  expectedVersion: string | undefined,
) {
  const task = await requireTask(id);
  const list = task.checklist ?? [];
  const itemIndex = typeof index === "number" ? index : Number.parseInt(index, 10);
  const stale =
    !Number.isInteger(itemIndex) ||
    itemIndex < 0 ||
    itemIndex >= list.length ||
    (expectedVersion !== undefined && checklistVersion(list) !== expectedVersion) ||
    (expectedLabel !== undefined && list[itemIndex]!.label !== expectedLabel);
  return { task, list, itemIndex, stale };
}

export const toggleChecklistItem = mutation(
  { access: "authenticated", input: checklistTarget },
  async (_ctx, { id, index, expectedLabel, expectedVersion }) => {
    const { task, list, itemIndex, stale } = await checklistItem(id, index, expectedLabel, expectedVersion);
    if (stale) return { id: task.id, checklist: plainChecklist(list), stale: true };
    const next: TodoChecklistItem[] = list.map((entry, idx) =>
      idx === itemIndex
        ? { label: entry.label, done: !entry.done }
        : { label: entry.label, done: entry.done },
    );
    await db.tasks.update(task.id, { checklist: next });
    return { id: task.id, checklist: next, stale: false };
  },
);

export const addChecklistItem = mutation(
  { access: "authenticated", input: { ...taskIdInput, label: f.text() } },
  async (_ctx, { id, label }) => {
    const taskId = requireTaskId(id);
    const clean = normalizeTaskTitle(label ?? "");
    if (clean === "") throw new HttpError(422, "invalid_input", "Enter a subtask label.", "/label");
    if (clean.length > 200) throw new HttpError(422, "invalid_input", "Subtask is too long.", "/label");
    const task = await requireTask(taskId);
    const next: TodoChecklistItem[] = [
      ...plainChecklist(task.checklist ?? []),
      { label: clean, done: false },
    ];
    await db.tasks.update(task.id, { checklist: next });
    return { id: task.id, checklist: next };
  },
);

export const removeChecklistItem = mutation(
  { access: "authenticated", input: checklistTarget },
  async (_ctx, { id, index, expectedLabel, expectedVersion }) => {
    const { task, list, itemIndex, stale } = await checklistItem(id, index, expectedLabel, expectedVersion);
    if (stale) return { id: task.id, checklist: plainChecklist(list), stale: true };
    const next = plainChecklist(list.filter((_entry, idx) => idx !== itemIndex));
    await db.tasks.update(task.id, { checklist: next });
    return { id: task.id, checklist: next, stale: false };
  },
);

export const snoozeTask = mutation(
  { access: "authenticated", input: { ...taskIdInput, days: f.json<number | string>() } },
  async (_ctx, { id, days }) => {
    const task = await requireTask(id);
    const delta = parseOptionalInt(days) ?? 1;
    const allBuckets = await loadBuckets();
    const scheduledAt = computeSnoozeIso(delta, Date.now());

    await db.tasks.update(task.id, {
      bucketIds: withStatus(task.bucketIds, allBuckets, "later"),
      scheduledAt,
      pendingBucket: "now",
    });
    await enqueueScheduleIfNeeded(task.id, scheduledAt);
    return { id: task.id, scheduledAt };
  },
);

// A form post leaves out blank fields, so the inspector sends `allFields` to say that a missing one
// was cleared. Without it, a missing field keeps its value.
const clearedFields = {
  notes: "",
  url: "",
  assigneeId: "",
  paraBucketIds: "",
  scheduledDate: "",
  recurringDays: "",
  blockedBy: "",
};

export const updateTask = mutation(
  {
    access: "authenticated",
    input: {
      ...taskIdInput,
      ...taskFields,
      details: f.text().optional(),
      paraBucketIds: f.text().optional(),
      pendingBucket: f.text().optional(),
      blockedBy: f.json<string | number>().optional(),
      allFields: f.text().optional(),
    },
  },
  async (_ctx, sent) => {
    const input = sent.allFields === "1" ? { ...clearedFields, ...sent } : sent;
    const existing = await requireTask(input.id);
    const title = normalizeTaskTitle(input.title ?? "");
    if (title === "") {
      throw new HttpError(422, "invalid_input", "Task title cannot be empty.", "/title");
    }

    const cleanUrl = cleanActionUrl(input.url);
    const priority = asPriority(input.priority, existing.priority);
    const visibility = asVisibility(input.visibility, existing.visibility);
    const assigneeId =
      input.assigneeId !== undefined ? parseOptionalInt(input.assigneeId) : existing.assigneeId;
    const allBuckets = await loadBuckets();
    const statusIds = statusBucketIds(allBuckets);
    const chosenIds =
      input.paraBucketIds !== undefined ? parseIdCsv(input.paraBucketIds) : existing.bucketIds;
    const columnId =
      input.statusBucket !== undefined
        ? requireColumn(allBuckets, input.statusBucket).id
        : (existing.bucketIds.find((id) => statusIds.includes(id)) ?? null);
    const nextBucketIds = replaceStatusBucket(chosenIds, statusIds, columnId);

    const scheduledAt =
      input.scheduledDate !== undefined ? parseDateInputToIso(input.scheduledDate) : existing.scheduledAt;
    const pendingBucket = asOptionalStatusSlug(input.pendingBucket ?? existing.pendingBucket);
    // A completed task has handed its repeat to the next one. A form opened earlier can't put it back.
    const recurringDays =
      input.recurringDays !== undefined && existing.completedAt === null
        ? (parseOptionalInt(input.recurringDays) ?? 0)
        : existing.recurringDays;
    const blockedBy = input.blockedBy !== undefined ? parseOptionalInt(input.blockedBy) : existing.blockedBy;
    if (blockedBy === existing.id) {
      throw new HttpError(422, "invalid_input", "A task cannot block itself.", "/blockedBy");
    }
    // The blocker can be private to someone else, and writing it again would be refused.
    // A refused new blocker stops here, before anything else is saved.
    if (blockedBy !== existing.blockedBy) await db.tasks.update(existing.id, { blockedBy });

    await db.tasks.update(existing.id, {
      title,
      notes: input.notes !== undefined ? normalizeOptionalText(input.notes) : existing.notes,
      details: input.details !== undefined ? normalizeOptionalText(input.details) : existing.details,
      url: input.url !== undefined ? cleanUrl : existing.url,
      priority,
      visibility,
      assigneeId,
      bucketIds: nextBucketIds,
      scheduledAt,
      pendingBucket:
        pendingBucket ?? (scheduledAt !== null || recurringDays > 0 || blockedBy !== null ? "now" : null),
      recurringDays,
    });

    await enqueueScheduleIfNeeded(existing.id, scheduledAt);
    return { id: existing.id, title };
  },
);

export const deleteTask = mutation(
  { access: "authenticated", destructive: true, input: taskIdInput },
  async (_ctx, { id }) => {
    const gone = await db.tasks.delete(requireTaskId(id));
    return { id: gone.id };
  },
);

export const createBucket = mutation(
  { access: "authenticated", input: { name: f.text(), kind: f.text(), color: f.text().optional() } },
  async (_ctx, { name, kind, color }) => {
    const cleanName = normalizeTaskTitle(name ?? "");
    if (cleanName === "") {
      throw new HttpError(422, "invalid_input", "Enter a bucket name.", "/name");
    }
    const validKind = asBucketKind(kind);
    if (validKind === null) {
      throw new HttpError(422, "invalid_input", "Choose status, project, area, or resource.", "/kind");
    }
    const allBuckets = await loadBuckets();
    const parent = findBucketBySlug(allBuckets, validKind);
    const cleanColor =
      color && /^#[0-9a-fA-F]{6}$/.test(color.trim()) ? color.trim() : BUCKET_KIND_COLORS[validKind];

    const created = await db.buckets.create({
      name: cleanName,
      kind: validKind,
      color: cleanColor,
      parent: parent ? parent.id : 0,
      sortOrder: 50,
    });
    return { id: created.id, slug: created.slug, name: created.name };
  },
);

// Admin queries, DataViews screen, metrics widget, and custom overview dashboard (/wp-admin/new/).
export const openTasksForAdmin = query({ access: "authenticated" }, async () => {
  const rows = await db.tasks.list({
    where: { completedAt: { isNull: true } },
    orderBy: { updatedAt: "desc" },
    limit: 100,
  });
  return { rows };
});

export const todoMetrics = query({ access: "authenticated" }, async () => {
  const rows = await loadVisibleTasks();
  return computeTodoViewCounts(rows.map(toTodoTask), await loadBuckets());
});

export const todoAdminScreen = adminScreen({
  title: "Task inbox",
  access: "authenticated",
  view: {
    action: openTasksForAdmin,
    items: "rows",
    id: "id",
    fields: {
      title: { label: "Task" },
      priority: { label: "Priority" },
      visibility: { label: "Visibility" },
      scheduledAt: { label: "Scheduled" },
      recurringDays: { label: "Repeat (days)" },
    },
    layout: {
      type: "table",
      titleField: "title",
      fields: ["priority", "visibility", "scheduledAt", "recurringDays"],
    },
  },
  actions: [
    { id: "toggle", label: "Complete task", action: toggleTask, input: { id: item("id") } },
    { id: "snooze", label: "Snooze 1 day", action: snoozeTask, input: { id: item("id"), days: 1 } },
    {
      id: "delete",
      label: "Move to trash",
      action: deleteTask,
      input: { id: item("id") },
      confirm: "Move this task to trash? It can still be restored later.",
    },
  ],
});

export const todoSummaryWidget = adminWidget({
  title: "Todo summary",
  description: "Live counts across your workspace.",
  access: "authenticated",
  action: todoMetrics,
  display: "metrics",
  metrics: [
    { id: "now", label: "Now", path: "now" },
    { id: "inbox", label: "Inbox", path: "inbox" },
    { id: "team", label: "Team", path: "team" },
    { id: "blocked", label: "Blocked", path: "blocked" },
  ],
  width: 2,
  height: 1,
  link: { label: "Manage tasks", to: "/screens/todo-admin-screen" },
});

export const todoDashboard = adminDashboard({
  title: "Todo overview",
  description: "Active focus, inbox triage, team tasks, and recent activity.",
  access: "authenticated",
  menu: { icon: "check" },
  widgets: [
    { widget: todoSummaryWidget, width: 2, height: 1 },
    { widget: "sp/content-overview", width: 2, height: 2 },
    { widget: "sp/recent-activity", width: 2, height: 2 },
  ],
});

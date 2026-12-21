import type { KindRow } from "spacepress";

export const TODO_STATUS_SLUGS: readonly TodoStatusSlug[] = ["inbox", "now", "later", "follow-up"] as const;

export const TODO_BUCKET_KINDS: readonly TodoBucketKind[] = [
  "status",
  "project",
  "area",
  "resource",
] as const;

export const TODO_PRIORITIES: readonly TodoPriority[] = ["none", "low", "medium", "high"] as const;

export const TODO_VISIBILITIES: readonly TodoVisibility[] = ["private", "team"] as const;

type Task = KindRow<"tasks">;
type Bucket = KindRow<"buckets">;

export type TodoStatusSlug = NonNullable<Task["pendingBucket"]>;
export type TodoBucketKind = Bucket["kind"];
export type TodoPriority = Task["priority"];
export type TodoVisibility = Task["visibility"];
export type TodoLayout = "list" | "board";
export type TodoBoardGroup = "status" | "project" | "area" | "resource" | "priority";
export type TodoFlagFilter = "blocked" | "recurring" | "team" | "scheduled";
export type TodoView =
  "now" | "inbox" | "follow-up" | "later" | "scheduled" | "blocked" | "team" | "all" | "done";

export type TodoChecklistItem = NonNullable<Task["checklist"]>[number];

// The workspace normalizes a missing parent to 0, a missing slug to "" and a missing checklist to [].
export type TodoBucket = Pick<Bucket, "id" | "name" | "slug" | "kind" | "color" | "sortOrder"> & {
  parent: number;
};
export type TodoTask = Pick<
  Task,
  | "id"
  | "title"
  | "notes"
  | "details"
  | "url"
  | "priority"
  | "visibility"
  | "assigneeId"
  | "bucketIds"
  | "ownerId"
  | "completedAt"
  | "scheduledAt"
  | "pendingBucket"
  | "blockedBy"
  | "recurringDays"
  | "createdAt"
  | "updatedAt"
> & { slug: string; checklist: TodoChecklistItem[] };

export interface TodoViewCounts {
  now: number;
  inbox: number;
  followUp: number;
  later: number;
  scheduled: number;
  blocked: number;
  team: number;
  all: number;
  done: number;
}

export interface TodoKanbanColumn {
  key: string;
  label: string;
  color: string;
  bucketId: number | null;
  priority: TodoPriority | null;
  isCompleted: boolean;
  tasks: TodoTask[];
}

/** Comma-separated ids (or an array of them), each positive and once, in the order given. */
export function parseIdCsv(raw: unknown): number[] {
  const text = String(raw ?? "");
  if (text === "") return [];
  const out: number[] = [];
  for (const part of text.split(",")) {
    const trimmed = part.trim();
    if (trimmed === "") continue;
    const id = Number.parseInt(trimmed, 10);
    if (Number.isInteger(id) && id > 0 && !out.includes(id)) {
      out.push(id);
    }
  }
  return out;
}

export function decodeWpText(raw: string): string {
  return raw
    .replaceAll("&amp;", "&")
    .replaceAll("&#038;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#039;", "'");
}

// The values each URL parameter or form field may take.
const LAYOUTS: TodoLayout[] = ["board", "list"];
const BOARD_GROUPS: TodoBoardGroup[] = ["status", "project", "area", "resource", "priority"];
const FLAG_FILTERS: TodoFlagFilter[] = ["blocked", "recurring", "team", "scheduled"];
const VIEWS: TodoView[] = [
  "now",
  "inbox",
  "follow-up",
  "later",
  "scheduled",
  "blocked",
  "team",
  "all",
  "done",
];

export function asOptionalStatusSlug(raw: string | null | undefined): TodoStatusSlug | null {
  return TODO_STATUS_SLUGS.find((value) => value === raw) ?? null;
}

export function asStatusSlug(raw: string | null | undefined, fallback: TodoStatusSlug): TodoStatusSlug {
  return TODO_STATUS_SLUGS.find((value) => value === raw) ?? fallback;
}

export function asOptionalPriority(raw: string | null | undefined): TodoPriority | null {
  return TODO_PRIORITIES.find((value) => value === raw) ?? null;
}

export function asPriority(raw: string | null | undefined, fallback: TodoPriority): TodoPriority {
  return TODO_PRIORITIES.find((value) => value === raw) ?? fallback;
}

export function asVisibility(raw: string | null | undefined, fallback: TodoVisibility): TodoVisibility {
  return TODO_VISIBILITIES.find((value) => value === raw) ?? fallback;
}

export function asLayout(raw: string | null | undefined, fallback: TodoLayout): TodoLayout {
  return LAYOUTS.find((value) => value === raw) ?? fallback;
}

export function asBoardGroup(raw: string | null | undefined, fallback: TodoBoardGroup): TodoBoardGroup {
  return BOARD_GROUPS.find((value) => value === raw) ?? fallback;
}

export function asOptionalFlagFilter(raw: string | null | undefined): TodoFlagFilter | null {
  return FLAG_FILTERS.find((value) => value === raw) ?? null;
}

export function asBucketKind(raw: string | null | undefined): TodoBucketKind | null {
  return TODO_BUCKET_KINDS.find((value) => value === raw) ?? null;
}

export function asTodoView(raw: string | null | undefined): TodoView {
  return VIEWS.find((value) => value === raw) ?? "now";
}

/** The dot color a bucket of each kind gets when it has none of its own. */
export const BUCKET_KIND_COLORS: Record<TodoBucketKind, string> = {
  status: "#f59e0b",
  project: "#3b82f6",
  area: "#10b981",
  resource: "#8b5cf6",
};

/** A bucket row as the workspace uses it: a missing parent is 0, and the name is decoded. */
export function toTodoBucket(row: Bucket): TodoBucket {
  return {
    id: row.id,
    name: decodeWpText(row.name),
    slug: row.slug,
    parent: row.parent ?? 0,
    kind: asBucketKind(row.kind) ?? "project",
    color: row.color ?? null,
    sortOrder: row.sortOrder,
  };
}

/** A task row as the workspace uses it: a missing slug is "", a missing checklist [], and the title is decoded. */
export function toTodoTask(row: Task): TodoTask {
  return {
    id: row.id,
    title: decodeWpText(row.title),
    slug: row.slug ?? "",
    notes: row.notes ?? null,
    details: row.details ?? null,
    url: row.url ?? null,
    priority: row.priority,
    visibility: row.visibility,
    assigneeId: row.assigneeId ?? null,
    checklist: row.checklist ?? [],
    bucketIds: row.bucketIds,
    ownerId: row.ownerId,
    completedAt: row.completedAt ?? null,
    scheduledAt: row.scheduledAt ?? null,
    pendingBucket: asOptionalStatusSlug(row.pendingBucket),
    blockedBy: row.blockedBy ?? null,
    recurringDays: row.recurringDays,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function normalizeTaskTitle(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

export function normalizeOptionalText(raw: string | null | undefined): string | null {
  if (raw === null || raw === undefined) return null;
  const trimmed = raw.trim();
  return trimmed === "" ? null : trimmed;
}

export function normalizeOptionalUrl(raw: string | null | undefined): string | null {
  const trimmed = normalizeOptionalText(raw);
  if (trimmed === null) return null;
  if (!trimmed.startsWith("https://") && !trimmed.startsWith("http://")) {
    return null;
  }
  return trimmed;
}

export function parseDateInputToIso(raw: string | null | undefined): string | null {
  const trimmed = normalizeOptionalText(raw);
  if (trimmed === null) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return `${trimmed}T09:00:00.000Z`;
  }
  const parsed = new Date(trimmed).getTime();
  if (!Number.isFinite(parsed)) return null;
  return new Date(parsed).toISOString();
}

export function toDateInputValue(iso: string | null | undefined): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export function computeNextOccurrenceIso(fromIso: string, recurringDays: number): string {
  const baseMs = new Date(fromIso).getTime();
  const safeBase = !Number.isFinite(baseMs) ? Date.now() : baseMs;
  const nextMs = safeBase + recurringDays * 86_400_000;
  return new Date(nextMs).toISOString();
}

export function computeSnoozeIso(daysFromNow: number, nowMs: number): string {
  const target = new Date(nowMs + daysFromNow * 86_400_000);
  const yyyy = target.getUTCFullYear();
  const mm = String(target.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(target.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T09:00:00.000Z`;
}

export function computeScheduleDelaySeconds(scheduledAtIso: string, nowMs: number): number {
  const targetMs = new Date(scheduledAtIso).getTime();
  if (!Number.isFinite(targetMs)) return 0;
  const diff = Math.floor((targetMs - nowMs) / 1000);
  return diff > 0 ? diff : 0;
}

export function replaceKindBucket(
  currentIds: readonly number[],
  kindBucketIds: readonly number[],
  nextBucketId: number | null,
): number[] {
  const kept: number[] = [];
  for (const id of currentIds) {
    if (!kindBucketIds.includes(id) && !kept.includes(id)) {
      kept.push(id);
    }
  }
  if (nextBucketId !== null && !kept.includes(nextBucketId)) {
    return [nextBucketId, ...kept];
  }
  return kept;
}

export function replaceStatusBucket(
  currentIds: readonly number[],
  allStatusIds: readonly number[],
  nextStatusId: number | null,
): number[] {
  return replaceKindBucket(currentIds, allStatusIds, nextStatusId);
}

export function appendBucketUnique(currentIds: readonly number[], bucketId: number): number[] {
  const next: number[] = [];
  for (const id of currentIds) {
    if (!next.includes(id)) next.push(id);
  }
  if (!next.includes(bucketId)) {
    next.push(bucketId);
  }
  return next;
}

export function removeBucketId(currentIds: readonly number[], bucketId: number): number[] {
  return replaceKindBucket(currentIds, [bucketId], null);
}

export function formatScheduleLabel(scheduledAt: string | null, todayYmd: string): string {
  if (!scheduledAt) return "";
  const ymd = scheduledAt.slice(0, 10);
  if (ymd === todayYmd) return "Today";
  const todayMs = new Date(`${todayYmd}T00:00:00.000Z`).getTime();
  const targetMs = new Date(`${ymd}T00:00:00.000Z`).getTime();
  if (Number.isFinite(todayMs) && Number.isFinite(targetMs)) {
    const diffDays = Math.round((targetMs - todayMs) / 86_400_000);
    if (diffDays === 1) return "Tomorrow";
    if (diffDays === -1) return "Yesterday";
    if (diffDays < -1) return `${Math.abs(diffDays)}d overdue`;
    if (diffDays > 1 && diffDays <= 6) return `In ${diffDays}d`;
  }
  return ymd;
}

export function isScheduleOverdue(scheduledAt: string | null, todayYmd: string): boolean {
  if (!scheduledAt) return false;
  return scheduledAt.slice(0, 10) < todayYmd;
}

export function userInitials(displayName: string): string {
  const clean = displayName.trim();
  if (clean === "") return "?";
  const parts = clean.split(/\s+/).filter((p) => p !== "");
  if (parts.length >= 2) {
    return `${parts[0]!.slice(0, 1)}${parts[1]!.slice(0, 1)}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

export function findBucketBySlug(buckets: TodoBucket[], slug: string): TodoBucket | null {
  for (const bucket of buckets) {
    if (bucket.slug === slug) return bucket;
  }
  return null;
}

export function bucketIdsForKind(buckets: TodoBucket[], kind: TodoBucketKind): number[] {
  const ids: number[] = [];
  for (const bucket of buckets) {
    if (bucket.kind === kind && bucket.parent > 0) ids.push(bucket.id);
  }
  return ids;
}

export function statusBucketIds(buckets: TodoBucket[]): number[] {
  return bucketIdsForKind(buckets, "status");
}

export function taskStatusSlug(task: TodoTask, buckets: TodoBucket[]): TodoStatusSlug | null {
  for (const bucketId of task.bucketIds) {
    for (const bucket of buckets) {
      if (bucket.id === bucketId && bucket.kind === "status") {
        const slug = asOptionalStatusSlug(bucket.slug);
        if (slug !== null) return slug;
      }
    }
  }
  return null;
}

export function taskHasBucketSlug(task: TodoTask, buckets: TodoBucket[], slug: string): boolean {
  for (const bucketId of task.bucketIds) {
    for (const bucket of buckets) {
      if (bucket.id === bucketId && bucket.slug === slug) return true;
    }
  }
  return false;
}

export function taskParaBuckets(task: TodoTask, buckets: TodoBucket[]): TodoBucket[] {
  const out: TodoBucket[] = [];
  for (const bucketId of task.bucketIds) {
    for (const bucket of buckets) {
      if (bucket.id === bucketId && bucket.kind !== "status" && bucket.parent > 0) {
        out.push(bucket);
      }
    }
  }
  return out;
}

export function isTaskBlocked(task: TodoTask, openTaskIds: number[]): boolean {
  if (task.completedAt !== null) return false;
  if (task.blockedBy === null) return false;
  return openTaskIds.includes(task.blockedBy);
}

export function checklistProgress(checklist: TodoChecklistItem[]): { done: number; total: number } {
  let done = 0;
  for (const entry of checklist) {
    if (entry.done) done += 1;
  }
  return { done, total: checklist.length };
}

export function priorityRank(priority: TodoPriority): number {
  if (priority === "high") return 3;
  if (priority === "medium") return 2;
  if (priority === "low") return 1;
  return 0;
}

export function computeTodoViewCounts(tasks: TodoTask[], buckets: TodoBucket[]): TodoViewCounts {
  const openIds: number[] = [];
  for (const task of tasks) {
    if (task.completedAt === null) openIds.push(task.id);
  }
  let now = 0;
  let inbox = 0;
  let followUp = 0;
  let later = 0;
  let scheduled = 0;
  let blocked = 0;
  let team = 0;
  let all = 0;
  let done = 0;

  for (const task of tasks) {
    if (task.completedAt !== null) {
      done += 1;
      continue;
    }
    all += 1;
    const status = taskStatusSlug(task, buckets);
    if (status === "now") now += 1;
    if (status === "inbox") inbox += 1;
    if (status === "follow-up") followUp += 1;
    if (status === "later") later += 1;
    if (task.scheduledAt !== null) scheduled += 1;
    if (isTaskBlocked(task, openIds)) blocked += 1;
    if (task.visibility === "team") team += 1;
  }

  return { now, inbox, followUp, later, scheduled, blocked, team, all, done };
}

function compareStrings(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function filterTasksForView(
  tasks: TodoTask[],
  buckets: TodoBucket[],
  view: TodoView,
  bucketSlug: string | null,
  query: string | null,
  priorityFilter: TodoPriority | null = null,
  flagFilter: TodoFlagFilter | null = null,
): TodoTask[] {
  const openIds: number[] = [];
  for (const task of tasks) {
    if (task.completedAt === null) openIds.push(task.id);
  }
  const needle = query ? query.trim().toLowerCase() : "";
  const out: TodoTask[] = [];

  for (const task of tasks) {
    const isDone = task.completedAt !== null;
    if (bucketSlug && bucketSlug !== "") {
      if (view === "done" ? !isDone : isDone) continue;
      if (!taskHasBucketSlug(task, buckets, bucketSlug)) continue;
    } else if (view === "done") {
      if (!isDone) continue;
    } else {
      if (isDone) continue;
      if (view === "now" && !taskHasBucketSlug(task, buckets, "now")) continue;
      if (view === "inbox" && !taskHasBucketSlug(task, buckets, "inbox")) continue;
      if (view === "follow-up" && !taskHasBucketSlug(task, buckets, "follow-up")) continue;
      if (view === "later" && !taskHasBucketSlug(task, buckets, "later")) continue;
      if (view === "scheduled" && task.scheduledAt === null) continue;
      if (view === "blocked" && !isTaskBlocked(task, openIds)) continue;
      if (view === "team" && task.visibility !== "team") continue;
    }

    if (priorityFilter !== null && task.priority !== priorityFilter) continue;
    if (flagFilter === "blocked" && !isTaskBlocked(task, openIds)) continue;
    if (flagFilter === "recurring" && task.recurringDays <= 0) continue;
    if (flagFilter === "team" && task.visibility !== "team") continue;
    if (flagFilter === "scheduled" && task.scheduledAt === null) continue;

    if (needle !== "") {
      const hay = `${task.title} ${task.notes ?? ""}`.toLowerCase();
      if (!hay.includes(needle)) continue;
    }

    out.push(task);
  }

  out.sort((a, b) => {
    if (view === "done") {
      return compareStrings(b.completedAt ?? "", a.completedAt ?? "");
    }
    if (view === "scheduled") {
      return compareStrings(a.scheduledAt ?? "9999", b.scheduledAt ?? "9999");
    }
    const pr = priorityRank(b.priority) - priorityRank(a.priority);
    if (pr !== 0) return pr;
    return compareStrings(b.updatedAt, a.updatedAt);
  });

  return out;
}

export function buildKanbanColumns(
  tasks: TodoTask[],
  buckets: TodoBucket[],
  groupBy: TodoBoardGroup,
  showDone: boolean,
): TodoKanbanColumn[] {
  const openTasks = tasks.filter((t) => t.completedAt === null);
  const doneTasks = tasks.filter((t) => t.completedAt !== null);
  const columns: TodoKanbanColumn[] = [];

  if (groupBy === "priority") {
    const levels: { key: TodoPriority; label: string; color: string }[] = [
      { key: "high", label: "High priority", color: "#dc2626" },
      { key: "medium", label: "Medium", color: "#d97706" },
      { key: "low", label: "Low", color: "#2563eb" },
      { key: "none", label: "No priority", color: "#64748b" },
    ];
    for (const level of levels) {
      columns.push({
        key: `priority:${level.key}`,
        label: level.label,
        color: level.color,
        bucketId: null,
        priority: level.key,
        isCompleted: false,
        tasks: openTasks.filter((t) => t.priority === level.key),
      });
    }
  } else {
    const groupBuckets = buckets.filter((b) => b.kind === groupBy && b.parent > 0);
    const groupIds = groupBuckets.map((b) => b.id);
    for (const bucket of groupBuckets) {
      columns.push({
        key: `bucket:${bucket.id}`,
        label: bucket.name,
        color: bucket.color ?? "#64748b",
        bucketId: bucket.id,
        priority: null,
        isCompleted: false,
        tasks: openTasks.filter((t) => t.bucketIds.includes(bucket.id)),
      });
    }
    const unassigned = openTasks.filter((t) => !t.bucketIds.some((id) => groupIds.includes(id)));
    if (groupBy !== "status" || unassigned.length > 0) {
      columns.push({
        key: "bucket:none",
        label: groupBy === "status" ? "Unsorted" : `No ${groupBy}`,
        color: "#94a3b8",
        bucketId: null,
        priority: null,
        isCompleted: false,
        tasks: unassigned,
      });
    }
  }

  if (showDone) {
    columns.push({
      key: "completed",
      label: "Completed",
      color: "#059669",
      bucketId: null,
      priority: null,
      isCompleted: true,
      tasks: doneTasks,
    });
  }

  return columns;
}

export function viewMeta(view: TodoView): { title: string; subtitle: string; defaultStatus: TodoStatusSlug } {
  if (view === "inbox") {
    return {
      title: "Inbox",
      subtitle: "Collect ideas here, then decide when to work on them.",
      defaultStatus: "inbox",
    };
  }
  if (view === "follow-up") {
    return {
      title: "Follow-up",
      subtitle: "Tasks waiting on someone else or an external reply.",
      defaultStatus: "follow-up",
    };
  }
  if (view === "later") {
    return {
      title: "Later",
      subtitle: "Come back to these when you have time.",
      defaultStatus: "later",
    };
  }
  if (view === "scheduled") {
    return {
      title: "Scheduled",
      subtitle: "These tasks move to the chosen column when they’re due.",
      defaultStatus: "later",
    };
  }
  if (view === "blocked") {
    return {
      title: "Blocked",
      subtitle: "Finish the blocking task to move work forward.",
      defaultStatus: "later",
    };
  }
  if (view === "team") {
    return {
      title: "Shared tasks",
      subtitle: "Everyone signed in to this app can read and edit these tasks.",
      defaultStatus: "now",
    };
  }
  if (view === "all") {
    return {
      title: "All Open",
      subtitle: "Your tasks and the ones people share with you.",
      defaultStatus: "inbox",
    };
  }
  if (view === "done") {
    return {
      title: "Completed",
      subtitle: "Reopen a task to put it back on the board.",
      defaultStatus: "now",
    };
  }
  return {
    title: "Now",
    subtitle: "What do you want to finish today?",
    defaultStatus: "now",
  };
}

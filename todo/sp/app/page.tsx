import "./todo.css";
export const template = "blank";

import { commentCountFor } from "../lib/comments";
import { f, type KindRow } from "spacepress";
import type { PageProps } from "./$types";
import {
  get_current_user_id,
  get_userdata,
  home_url,
  is_user_logged_in,
  wp_login_url,
} from "spacepress/server/wp";
import { Comments, Link, Live, useFormState } from "spacepress/app";
import { ChecklistEditor } from "../components/ChecklistEditor";
import { KanbanDragTarget } from "../components/KanbanDragController";
import { LiveWorkspacePulse } from "../components/LiveWorkspacePulse";
import { ParaBucketPicker } from "../components/ParaBucketPicker";
import { TaskCheckButton } from "../components/TaskCheckButton";
import { TodoShortcuts } from "../components/TodoShortcuts";
import {
  TODO_STATUS_SLUGS,
  TODO_BUCKET_KINDS,
  asBoardGroup,
  asLayout,
  asOptionalFlagFilter,
  asOptionalPriority,
  asTodoView,
  BUCKET_KIND_COLORS,
  buildKanbanColumns,
  computeTodoViewCounts,
  checklistProgress,
  decodeWpText,
  filterTasksForView,
  formatScheduleLabel,
  isScheduleOverdue,
  taskParaBuckets,
  taskStatusSlug,
  toTodoTask,
  userInitials,
  viewMeta,
  type TodoBoardGroup,
  type TodoBucketKind,
  type TodoFlagFilter,
  type TodoLayout,
  type TodoPriority,
  type TodoTask,
  type TodoView,
} from "../lib/todo";
import {
  completeAndStopRecurring,
  setupWorkspace,
  createBucket,
  createTask,
  deleteTask,
  loadBuckets,
  moveTaskBucket,
  moveTaskColumn,
  snoozeTask,
  toggleTask,
  updateTask,
} from "../server";

export const search = {
  view: f.text().optional(),
  bucket: f.text().optional(),
  q: f.text().optional(),
  task: f.integer().optional(),
  layout: f.text().optional(),
  groupBy: f.text().optional(),
  priority: f.text().optional(),
  flag: f.text().optional(),
  showDone: f.text().optional(),
};

export const metadata = { title: "Workspace" };

type QueryState = f.infer<typeof search>;

function buildQuery(params: QueryState): string {
  const parts: string[] = [];
  if (params.view) parts.push(`view=${encodeURIComponent(params.view)}`);
  if (params.bucket) parts.push(`bucket=${encodeURIComponent(params.bucket)}`);
  if (params.q) parts.push(`q=${encodeURIComponent(params.q)}`);
  if (params.layout) parts.push(`layout=${encodeURIComponent(params.layout)}`);
  if (params.groupBy) parts.push(`groupBy=${encodeURIComponent(params.groupBy)}`);
  if (params.priority) parts.push(`priority=${encodeURIComponent(params.priority)}`);
  if (params.flag) parts.push(`flag=${encodeURIComponent(params.flag)}`);
  if (params.showDone === "1") parts.push("showDone=1");
  if (params.task && params.task > 0) parts.push(`task=${params.task}`);
  return parts.join("&");
}

function resolveUserLabel(userId: number | null): { name: string; initials: string } | null {
  if (userId === null || userId <= 0) return null;
  const data = get_userdata(userId);
  if (data === false) return null;
  return { name: data.display_name, initials: userInitials(data.display_name) };
}

export default async function TodoWorkspacePage({ search: filters, db }: PageProps<typeof search>) {
  const activeView: TodoView = asTodoView(filters.view);
  const activeBucketSlug = filters.bucket && filters.bucket.trim() !== "" ? filters.bucket.trim() : null;
  const queryText = filters.q && filters.q.trim() !== "" ? filters.q.trim() : null;
  const selectedTaskId = filters.task ?? null;
  const activeLayout: TodoLayout = asLayout(filters.layout, "list");
  const boardGroup: TodoBoardGroup = asBoardGroup(filters.groupBy, "status");
  const priorityFilter: TodoPriority | null = asOptionalPriority(filters.priority);
  const flagFilter: TodoFlagFilter | null = asOptionalFlagFilter(filters.flag);
  const showDoneColumn = filters.showDone === "1";

  if (!is_user_logged_in()) {
    return (
      <main className="auth-shell">
        <h1>Your tasks</h1>
        <p>Sign in to see your tasks and the ones your team shares with you.</p>
        <a href={wp_login_url(home_url("/"))} className="btn btn--primary">
          Sign in
        </a>
      </main>
    );
  }
  const currentUserId = get_current_user_id();
  const currentUser = get_userdata(currentUserId);
  const currentUserName = currentUser !== false ? currentUser.display_name : "Me";

  const createState = useFormState(createTask);
  const updateState = useFormState(updateTask);
  const bucketState = useFormState(createBucket);
  const toggleState = useFormState(toggleTask);
  const stopRecurringState = useFormState(completeAndStopRecurring);
  const snoozeState = useFormState(snoozeTask);
  const deleteState = useFormState(deleteTask);

  const allBuckets = await loadBuckets();

  const setup = useFormState(setupWorkspace);
  const required = [...TODO_BUCKET_KINDS, ...TODO_STATUS_SLUGS];
  if (required.some((slug) => !allBuckets.some((bucket) => bucket.slug === slug))) {
    return (
      <main className="auth-shell">
        <h1>Set up your board</h1>
        <p>
          Start with Inbox, Now, Follow-up and Later. Tasks start private. You, your assignee and app
          administrators can see them.
        </p>
        <form action={setupWorkspace}>
          <button className="btn btn--primary">Set up board</button>
          {setup.error && <p role="alert">{setup.error.message}</p>}
        </form>
      </main>
    );
  }
  const PAGE_SIZE = 250;
  const rawTasks: KindRow<"tasks">[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const batch = await db.tasks.list({ orderBy: { updatedAt: "desc" }, limit: PAGE_SIZE, offset });
    for (const row of batch) rawTasks.push(row);
    if (batch.length < PAGE_SIZE) break;
  }
  const allTasks: TodoTask[] = rawTasks.map(toTodoTask);

  const counts = computeTodoViewCounts(allTasks, allBuckets);
  const todayYmd = new Date().toISOString().slice(0, 10);
  const openTasks = allTasks.filter((t) => t.completedAt === null);
  // Open tasks by id, how many open tasks each one blocks, and how many open tasks each bucket holds.
  const openById = new Map<number, TodoTask>();
  const blockingCounts = new Map<number, number>();
  const openPerBucket = new Map<number, number>();
  for (const t of openTasks) {
    openById.set(t.id, t);
    if (t.blockedBy !== null) blockingCounts.set(t.blockedBy, (blockingCounts.get(t.blockedBy) ?? 0) + 1);
    for (const bucketId of new Set(t.bucketIds))
      openPerBucket.set(bucketId, (openPerBucket.get(bucketId) ?? 0) + 1);
  }

  // In Board mode, show tasks across the whole scope (or active bucket / team view) so columns
  // always display cards side-by-side instead of filtering to a single status bucket.
  const boardScopeView: TodoView =
    activeLayout === "board" &&
    activeBucketSlug === null &&
    (activeView === "now" || activeView === "inbox" || activeView === "follow-up" || activeView === "later")
      ? "all"
      : activeView;

  const visibleTasks = filterTasksForView(
    allTasks,
    allBuckets,
    activeLayout === "board" ? boardScopeView : activeView,
    activeBucketSlug,
    queryText,
    priorityFilter,
    flagFilter,
  );

  // For the optional Completed column on the Kanban board, include matching completed tasks too.
  // When already in `view=done`, `visibleTasks` already holds the matching completed tasks.
  const effectiveShowDone = showDoneColumn || activeView === "done";
  const boardPool: TodoTask[] =
    activeLayout === "board" && effectiveShowDone && activeView !== "done"
      ? [
          ...visibleTasks,
          ...filterTasksForView(
            allTasks,
            allBuckets,
            "done",
            activeBucketSlug,
            queryText,
            priorityFilter,
            flagFilter,
          ),
        ]
      : visibleTasks;

  const kanbanColumns =
    activeLayout === "board" ? buildKanbanColumns(boardPool, allBuckets, boardGroup, effectiveShowDone) : [];

  const statusBuckets = allBuckets.filter((b) => b.kind === "status" && b.parent > 0);
  const paraBuckets = allBuckets.filter((b) => b.kind !== "status" && b.parent > 0);
  const paraSections: { kind: TodoBucketKind; heading: string }[] = [
    { kind: "project", heading: "Projects" },
    { kind: "area", heading: "Areas" },
    { kind: "resource", heading: "Resources" },
  ];

  const activeBucket = activeBucketSlug
    ? (allBuckets.find((b) => b.slug === activeBucketSlug) ?? null)
    : null;
  const meta = viewMeta(activeView);
  const headerTitle = activeBucket
    ? activeBucket.name
    : activeLayout === "board" && boardScopeView === "all"
      ? "Board"
      : meta.title;
  const headerSubtitle = activeBucket
    ? activeView === "done"
      ? `Completed tasks in ${activeBucket.name} (${activeBucket.kind}).`
      : `Open tasks in ${activeBucket.name} (${activeBucket.kind}).`
    : activeLayout === "board" && boardScopeView === "all"
      ? "Drag a task to another column to move it."
      : meta.subtitle;

  let selectedRawTask = selectedTaskId ? (rawTasks.find((t) => t.id === selectedTaskId) ?? null) : null;
  if (selectedTaskId !== null && selectedRawTask === null) {
    selectedRawTask = await db.tasks.get(selectedTaskId);
  }
  const selectedTask: TodoTask | null = selectedRawTask ? toTodoTask(selectedRawTask) : null;
  const selectedBlockerId = selectedTask?.blockedBy ?? 0;
  const currentBlockerOutsideCandidates =
    selectedBlockerId > 0 && !openById.has(selectedBlockerId) ? await db.tasks.get(selectedBlockerId) : null;

  const baseState: QueryState = {
    view: activeView,
    bucket: activeBucketSlug ?? undefined,
    q: queryText ?? undefined,
    layout: activeLayout,
    groupBy: boardGroup,
    priority: priorityFilter ?? undefined,
    flag: flagFilter ?? undefined,
    showDone: showDoneColumn ? "1" : undefined,
  };

  const closeInspectorQuery = buildQuery(baseState);

  const navItems: { view: TodoView; label: string; icon: string; count: number; color: string }[] = [
    { view: "now", label: "Now", icon: "★", count: counts.now, color: "#f59e0b" },
    { view: "inbox", label: "Inbox", icon: "▤", count: counts.inbox, color: "#3b82f6" },
    { view: "follow-up", label: "Follow-up", icon: "↗", count: counts.followUp, color: "#8b5cf6" },
    { view: "later", label: "Later", icon: "◷", count: counts.later, color: "#64748b" },
    { view: "scheduled", label: "Scheduled", icon: "◫", count: counts.scheduled, color: "#e11d48" },
    { view: "blocked", label: "Blocked", icon: "⊘", count: counts.blocked, color: "#ea580c" },
    { view: "team", label: "Shared tasks", icon: "◈", count: counts.team, color: "#0891b2" },
    { view: "all", label: "All Open", icon: "☰", count: counts.all, color: "#0ea5e9" },
    { view: "done", label: "Completed", icon: "✓", count: counts.done, color: "#10b981" },
  ];

  const groupOptions: { key: TodoBoardGroup; label: string }[] = [
    { key: "status", label: "Status" },
    { key: "project", label: "Project" },
    { key: "area", label: "Area" },
    { key: "resource", label: "Resource" },
    { key: "priority", label: "Priority" },
  ];

  const priorityOptions: { key: TodoPriority; label: string }[] = [
    { key: "high", label: "High" },
    { key: "medium", label: "Medium" },
    { key: "low", label: "Low" },
  ];

  const flagOptions: { key: TodoFlagFilter; label: string }[] = [
    { key: "team", label: "Team" },
    { key: "blocked", label: "Blocked" },
    { key: "recurring", label: "Recurring" },
    { key: "scheduled", label: "Scheduled" },
  ];

  const hasActiveFilters = priorityFilter !== null || flagFilter !== null || queryText !== null;

  const selectedStatus = selectedTask ? (taskStatusSlug(selectedTask, allBuckets) ?? "inbox") : "inbox";
  const selectedParaIds = selectedTask
    ? taskParaBuckets(selectedTask, allBuckets)
        .map((b) => String(b.id))
        .join(",")
    : "";
  const selectedPickerBuckets = paraBuckets.map((b) => ({
    id: b.id,
    name: b.name,
    kind: b.kind,
    color: b.color ?? "#64748b",
  }));
  const blockerCandidates = selectedTask ? openTasks.filter((t) => t.id !== selectedTask.id) : [];
  const selectedChecklistItems = selectedTask
    ? selectedTask.checklist.map((entry, index) => ({
        index,
        label: entry.label,
        done: entry.done,
      }))
    : [];

  const workspaceClass =
    selectedTask !== null
      ? activeLayout === "board"
        ? "todo-workspace todo-workspace--board todo-workspace--inspecting"
        : "todo-workspace todo-workspace--inspecting"
      : activeLayout === "board"
        ? "todo-workspace todo-workspace--board"
        : "todo-workspace";

  return (
    <div className={workspaceClass}>
      {/* Left Navigation Rail */}
      <aside className="todo-sidebar" aria-label="Views and taxonomy buckets">
        <div className="todo-sidebar__head">
          <span className="todo-sidebar__label">Workspace</span>
          <LiveWorkspacePulse initialOpen={counts.all} />
        </div>

        <nav className="todo-nav" aria-label="Views">
          {navItems.map((entry) => {
            const isCurrent = activeBucketSlug === null && activeView === entry.view;
            return (
              <Link
                key={entry.view}
                href={`/?${buildQuery({ view: entry.view, layout: activeLayout, groupBy: boardGroup })}`}
                className={isCurrent ? "todo-nav__item todo-nav__item--active" : "todo-nav__item"}
              >
                <span className="todo-nav__left">
                  <span className="todo-nav__icon" style={{ color: entry.color }} aria-hidden="true">
                    {entry.icon}
                  </span>
                  <span>{entry.label}</span>
                </span>
                <span className="todo-nav__count">{entry.count}</span>
              </Link>
            );
          })}
        </nav>

        {paraSections.map(({ kind, heading }) => {
          const buckets = paraBuckets.filter((b) => b.kind === kind);
          return (
            buckets.length > 0 && (
              <div key={kind} className="todo-nav__section">
                <span className="todo-nav__heading">{heading}</span>
                {buckets.map((bucket) => {
                  const count = openPerBucket.get(bucket.id) ?? 0;
                  const isCurrent = activeBucketSlug === bucket.slug;
                  return (
                    <Link
                      key={bucket.id}
                      href={`/?${buildQuery({ bucket: bucket.slug, layout: activeLayout, groupBy: boardGroup })}`}
                      className={isCurrent ? "todo-nav__item todo-nav__item--active" : "todo-nav__item"}
                    >
                      <span className="todo-nav__left">
                        <span
                          className="todo-nav__dot"
                          style={{ backgroundColor: bucket.color ?? BUCKET_KIND_COLORS[kind] }}
                          aria-hidden="true"
                        />
                        <span>{bucket.name}</span>
                      </span>
                      <span className="todo-nav__count">{count}</span>
                    </Link>
                  );
                })}
              </div>
            )
          );
        })}

        <details className="todo-new-bucket">
          <summary>+ New column, project or area</summary>
          <form action={createBucket} className="todo-new-bucket__form">
            <input
              name="name"
              placeholder="Bucket or column name"
              className="field-input"
              required
              maxLength={80}
            />
            <select name="kind" className="field-select">
              <option value="project" selected>
                Project
              </option>
              <option value="area">Area</option>
              <option value="resource">Resource</option>
              <option value="status">Status column</option>
            </select>
            <button className="btn btn--subtle btn--xs">Create bucket</button>
            {bucketState.error && (
              <p className="form-banner form-banner--error">{bucketState.error.message}</p>
            )}
          </form>
        </details>

        <div className="todo-sidebar__footer">
          <TodoShortcuts hasInspector={selectedTask !== null} />

          <a href="/wp-admin/new/screens/todo-admin-screen" className="sp-topbar__link">
            Task inbox ↗
          </a>
        </div>
      </aside>

      {/* Main Workspace Canvas */}
      <main className={activeLayout === "board" ? "todo-main todo-main--board" : "todo-main"}>
        <header className="todo-header">
          <div>
            <div className="todo-header__title-row">
              <h1 className="todo-header__title">{headerTitle}</h1>
              <span className="todo-header__pill">{visibleTasks.length}</span>
            </div>
            <p className="todo-header__subtitle">{headerSubtitle}</p>
          </div>

          <div className="todo-header__right">
            {/* List | Board Segmented Switcher */}
            <div className="segmented" role="group" aria-label="View layout">
              <Link
                href={`/?${buildQuery({ ...baseState, layout: "list" })}`}
                className={
                  activeLayout === "list" ? "segmented__btn segmented__btn--active" : "segmented__btn"
                }
              >
                ☰ List
              </Link>
              <Link
                href={`/?${buildQuery({ ...baseState, layout: "board" })}`}
                className={
                  activeLayout === "board" ? "segmented__btn segmented__btn--active" : "segmented__btn"
                }
              >
                ▥ Board
              </Link>
            </div>

            <form method="get" action="/" className="todo-search">
              <input type="hidden" name="view" value={activeView} />
              <input type="hidden" name="layout" value={activeLayout} />
              <input type="hidden" name="groupBy" value={boardGroup} />
              {activeBucketSlug && <input type="hidden" name="bucket" value={activeBucketSlug} />}
              {priorityFilter && <input type="hidden" name="priority" value={priorityFilter} />}
              {flagFilter && <input type="hidden" name="flag" value={flagFilter} />}
              {showDoneColumn && <input type="hidden" name="showDone" value="1" />}
              <input
                id="todo-search-input"
                type="search"
                name="q"
                defaultValue={queryText ?? ""}
                placeholder="Search tasks… (/)"
                className="todo-search__input"
                aria-label="Search tasks"
              />
              {queryText && (
                <Link href={`/?${buildQuery({ ...baseState, q: undefined })}`} className="todo-search__clear">
                  Clear
                </Link>
              )}
            </form>
          </div>
        </header>

        {/* Board Controls + Filter Pills */}
        <div className="toolbar">
          {activeLayout === "board" && (
            <div className="toolbar__group" aria-label="Group Kanban columns by taxonomy">
              <span className="toolbar__label">Columns:</span>
              {groupOptions.map((opt) => (
                <Link
                  key={opt.key}
                  href={`/?${buildQuery({ ...baseState, layout: "board", groupBy: opt.key })}`}
                  className={boardGroup === opt.key ? "filter-pill filter-pill--active" : "filter-pill"}
                >
                  {opt.label}
                </Link>
              ))}
              <Link
                href={`/?${buildQuery({ ...baseState, layout: "board", showDone: showDoneColumn ? undefined : "1" })}`}
                className={showDoneColumn ? "filter-pill filter-pill--active" : "filter-pill"}
              >
                {showDoneColumn ? "✓ Done column" : "+ Done column"}
              </Link>
            </div>
          )}

          <div className="toolbar__group" aria-label="Filter by priority or state">
            <span className="toolbar__label">Filter:</span>
            {priorityOptions.map((opt) => {
              const isOn = priorityFilter === opt.key;
              return (
                <Link
                  key={opt.key}
                  href={`/?${buildQuery({ ...baseState, priority: isOn ? undefined : opt.key })}`}
                  className={isOn ? "filter-pill filter-pill--active" : "filter-pill"}
                >
                  {opt.label}
                </Link>
              );
            })}
            <span className="toolbar__sep" aria-hidden="true" />
            {flagOptions.map((opt) => {
              const isOn = flagFilter === opt.key;
              return (
                <Link
                  key={opt.key}
                  href={`/?${buildQuery({ ...baseState, flag: isOn ? undefined : opt.key })}`}
                  className={isOn ? "filter-pill filter-pill--active" : "filter-pill"}
                >
                  {opt.label}
                </Link>
              );
            })}
            {hasActiveFilters && (
              <Link
                href={`/?${buildQuery({
                  view: activeView,
                  bucket: activeBucketSlug ?? undefined,
                  layout: activeLayout,
                  groupBy: boardGroup,
                  showDone: showDoneColumn ? "1" : undefined,
                })}`}
                className="todo-search__clear"
              >
                Reset
              </Link>
            )}
          </div>
        </div>

        {/* Quick add */}

        <form action={createTask} className="quick-add">
          <div className="quick-add__top">
            <span className="quick-add__plus" aria-hidden="true">
              +
            </span>
            <input
              id="quick-add-title"
              name="title"
              type="text"
              className="quick-add__title"
              placeholder="New task…"
              required
              maxLength={240}
              defaultValue={createState.values.title ?? ""}
            />
            <button className="btn btn--primary">Add task</button>
          </div>
          <div className="quick-add__controls">
            <div className="quick-add__meta">
              <select name="statusBucket" className="field-select" aria-label="Status bucket">
                <option value="inbox" selected={meta.defaultStatus === "inbox"}>
                  Inbox
                </option>
                <option value="now" selected={meta.defaultStatus === "now"}>
                  Now
                </option>
                <option value="follow-up" selected={meta.defaultStatus === "follow-up"}>
                  Follow-up
                </option>
                <option value="later" selected={meta.defaultStatus === "later"}>
                  Later
                </option>
              </select>
              <select name="priority" className="field-select" aria-label="Priority">
                <option value="none" selected>
                  No priority
                </option>
                <option value="high">High priority</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <select name="visibility" className="field-select" aria-label="Visibility">
                <option value="private" selected>
                  Private
                </option>
                <option value="team">Shared with everyone signed in</option>
              </select>
              <select name="paraBucketId" className="field-select" aria-label="Project or area">
                <option value="" selected={activeBucket === null}>
                  No project / area
                </option>
                {paraBuckets.map((bucket) => (
                  <option
                    key={bucket.id}
                    value={String(bucket.id)}
                    selected={activeBucket !== null && activeBucket.id === bucket.id}
                  >
                    {bucket.name} ({bucket.kind})
                  </option>
                ))}
              </select>
              <input
                name="scheduledDate"
                type="date"
                className="field-input"
                aria-label="Schedule date"
                title="Schedule date"
              />
            </div>
          </div>
          {createState.error && (
            <p role="alert" className="form-banner form-banner--error">
              {createState.error.message}
            </p>
          )}
          {createState.result && (
            <p role="status" className="form-banner form-banner--ok">
              Task added.
            </p>
          )}
        </form>

        {/* Feedback Banners */}
        {toggleState.result && toggleState.result.unblockedCount > 0 && (
          <p role="status" className="form-banner form-banner--ok">
            Completed task and automatically unblocked {toggleState.result.unblockedCount} waiting task(s).
          </p>
        )}
        {stopRecurringState.result && (
          <p role="status" className="form-banner form-banner--ok">
            Completed task and stopped recurrence.
          </p>
        )}
        {snoozeState.result && (
          <p role="status" className="form-banner form-banner--ok">
            Snoozed until {snoozeState.result.scheduledAt.slice(0, 10)}.
          </p>
        )}
        {deleteState.result && (
          <p role="status" className="form-banner form-banner--ok">
            Moved task to trash.
          </p>
        )}

        {/* Live Workspace Content: List OR Taxonomy-Driven Kanban Board */}
        <Live id="task-list">
          {activeLayout === "board" ? (
            <div className="kanban-board" role="region" aria-label="Kanban board">
              {kanbanColumns.map((col) => {
                const colStatusSlug =
                  boardGroup === "status" && col.bucketId !== null
                    ? (statusBuckets.find((b) => b.id === col.bucketId)?.slug ?? "inbox")
                    : "now";
                const colParaId =
                  boardGroup !== "status" && boardGroup !== "priority" && col.bucketId !== null
                    ? String(col.bucketId)
                    : activeBucket
                      ? String(activeBucket.id)
                      : "";
                const colPriority = boardGroup === "priority" && col.priority ? col.priority : "none";

                return (
                  <div key={col.key} data-wp-key={`column:${col.key}`} className="kanban-keyed">
                    <KanbanDragTarget
                      className="kanban-col"
                      target={{
                        kind: "column",
                        key: col.key,
                        groupBy: boardGroup,
                        bucketId: col.bucketId,
                        priority: col.priority,
                        complete: col.isCompleted,
                      }}
                    >
                      <header className="kanban-col__head">
                        <span className="kanban-col__title">
                          <span
                            className="todo-nav__dot"
                            style={{ backgroundColor: col.color }}
                            aria-hidden="true"
                          />
                          <span>{col.label}</span>
                        </span>
                        <span className="kanban-col__count">{col.tasks.length}</span>
                      </header>

                      <div className="kanban-col__cards">
                        {col.tasks.length === 0 ? (
                          <p className="kanban-col__empty">Drop a card here</p>
                        ) : (
                          col.tasks.map((task) => {
                            const isDone = task.completedAt !== null;
                            const tags = taskParaBuckets(task, allBuckets);
                            const progress = checklistProgress(task.checklist);
                            const assignee = resolveUserLabel(task.assigneeId);
                            const comments = commentCountFor(task.id);
                            const scheduleLabel = formatScheduleLabel(task.scheduledAt, todayYmd);
                            const overdue = !isDone && isScheduleOverdue(task.scheduledAt, todayYmd);
                            const blocker = task.blockedBy ? (openById.get(task.blockedBy) ?? null) : null;
                            const inspectQuery = buildQuery({ ...baseState, task: task.id });
                            const isSelected = selectedTask !== null && selectedTask.id === task.id;

                            return (
                              <div key={task.id} data-wp-key={`card:${task.id}`} className="kanban-keyed">
                                <KanbanDragTarget
                                  target={{ kind: "card", taskId: task.id, enabled: true }}
                                  className={
                                    isSelected
                                      ? isDone
                                        ? "kanban-card kanban-card--selected kanban-card--done"
                                        : "kanban-card kanban-card--selected"
                                      : isDone
                                        ? "kanban-card kanban-card--done"
                                        : "kanban-card"
                                  }
                                >
                                  <div className="kanban-card__top">
                                    <TaskCheckButton
                                      taskId={task.id}
                                      completed={isDone}
                                      label={isDone ? `Reopen ${task.title}` : `Complete ${task.title}`}
                                    />

                                    <Link
                                      href={`/?${inspectQuery}`}
                                      className="kanban-card__title task-row__title"
                                    >
                                      {task.title}
                                    </Link>
                                  </div>

                                  {task.notes && <p className="kanban-card__notes">{task.notes}</p>}

                                  {progress.total > 0 && (
                                    <div
                                      className="checklist-meter"
                                      title={`${progress.done} of ${progress.total} subtasks done`}
                                    >
                                      <span className="checklist-meter__label">
                                        ☑ {progress.done}/{progress.total}
                                      </span>
                                      <span className="checklist-meter__track" aria-hidden="true">
                                        <span
                                          className="checklist-meter__fill"
                                          style={{
                                            width: `${Math.round((progress.done / progress.total) * 100)}%`,
                                          }}
                                        />
                                      </span>
                                    </div>
                                  )}

                                  <div className="kanban-card__footer">
                                    <div className="task-row__meta">
                                      {task.priority !== "none" && (
                                        <span className={`chip chip--priority-${task.priority}`}>
                                          {task.priority}
                                        </span>
                                      )}
                                      {task.visibility === "team" && (
                                        <span className="chip chip--team">◈ Team</span>
                                      )}
                                      {tags.map((bucket) => (
                                        <span key={bucket.id} className="chip">
                                          <span
                                            className="chip__dot"
                                            style={{ backgroundColor: bucket.color ?? "#64748b" }}
                                            aria-hidden="true"
                                          />
                                          {bucket.name}
                                        </span>
                                      ))}
                                      {scheduleLabel !== "" && (
                                        <span
                                          className={overdue ? "chip chip--overdue" : "chip chip--schedule"}
                                        >
                                          ◫ {scheduleLabel}
                                        </span>
                                      )}
                                      {task.recurringDays > 0 && (
                                        <span className="chip">↻ {task.recurringDays}d</span>
                                      )}
                                      {blocker && <span className="chip chip--blocked">⊘ Blocked</span>}
                                      {comments > 0 && <span className="chip">💬 {comments}</span>}
                                    </div>
                                    {assignee && (
                                      <span
                                        className="avatar-badge avatar-badge--xs"
                                        title={`Assigned to ${assignee.name}`}
                                      >
                                        {assignee.initials}
                                      </span>
                                    )}
                                  </div>
                                </KanbanDragTarget>
                              </div>
                            );
                          })
                        )}
                      </div>

                      {!col.isCompleted && (
                        <details className="kanban-col__add">
                          <summary>+ Add card</summary>
                          <form action={createTask} className="kanban-col__add-form">
                            <input type="hidden" name="statusBucket" value={colStatusSlug} />
                            <input type="hidden" name="priority" value={colPriority} />
                            {colParaId !== "" && (
                              <input type="hidden" name="paraBucketId" value={colParaId} />
                            )}
                            <input
                              name="title"
                              className="field-input"
                              placeholder={`Add to ${col.label}…`}
                              required
                              maxLength={240}
                            />
                            <button className="btn btn--primary btn--xs">Add</button>
                          </form>
                        </details>
                      )}
                    </KanbanDragTarget>
                  </div>
                );
              })}
            </div>
          ) : visibleTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__icon" aria-hidden="true">
                ✓
              </div>
              <p className="empty-state__title">All clear in {headerTitle}</p>
              <p className="empty-state__copy">
                Press <kbd>N</kbd> to capture a task, switch to Board view, or adjust your filters.
              </p>
            </div>
          ) : (
            <div className="task-list" role="list">
              {visibleTasks.map((task) => {
                const isDone = task.completedAt !== null;
                const status = taskStatusSlug(task, allBuckets);
                const tags = taskParaBuckets(task, allBuckets);
                const progress = checklistProgress(task.checklist);
                const assignee = resolveUserLabel(task.assigneeId);
                const comments = commentCountFor(task.id);
                const blocker = task.blockedBy ? (openById.get(task.blockedBy) ?? null) : null;
                const blockingCount = blockingCounts.get(task.id) ?? 0;
                const scheduleLabel = formatScheduleLabel(task.scheduledAt, todayYmd);
                const overdue = !isDone && isScheduleOverdue(task.scheduledAt, todayYmd);
                const inspectQuery = buildQuery({ ...baseState, task: task.id });
                const isSelected = selectedTask !== null && selectedTask.id === task.id;
                const rowClass = isSelected
                  ? isDone
                    ? "task-row task-row--selected task-row--done"
                    : "task-row task-row--selected"
                  : isDone
                    ? "task-row task-row--done"
                    : "task-row";

                return (
                  <article key={task.id} className={rowClass} role="listitem" data-task-row="true">
                    <TaskCheckButton
                      taskId={task.id}
                      completed={isDone}
                      label={isDone ? `Reopen ${task.title}` : `Complete ${task.title}`}
                    />

                    <div className="task-row__body">
                      <div className="task-row__top">
                        <Link href={`/?${inspectQuery}`} className="task-row__title">
                          {task.title}
                        </Link>
                      </div>
                      {task.notes && <p className="task-row__notes">{task.notes}</p>}
                      <div className="task-row__meta">
                        {task.priority !== "none" && (
                          <span className={`chip chip--priority-${task.priority}`}>{task.priority}</span>
                        )}
                        {task.visibility === "team" && <span className="chip chip--team">◈ Team</span>}
                        {status &&
                          (activeView === "all" ||
                            activeView === "done" ||
                            activeView === "team" ||
                            activeBucketSlug !== null) && <span className="chip">{status}</span>}
                        {tags.map((bucket) => (
                          <Link
                            key={bucket.id}
                            href={`/?${buildQuery({ bucket: bucket.slug, layout: activeLayout, groupBy: boardGroup })}`}
                            className="chip"
                          >
                            <span
                              className="chip__dot"
                              style={{ backgroundColor: bucket.color ?? "#64748b" }}
                              aria-hidden="true"
                            />
                            {bucket.name}
                          </Link>
                        ))}
                        {progress.total > 0 && (
                          <span className="chip chip--checklist">
                            ☑ {progress.done}/{progress.total}
                          </span>
                        )}
                        {scheduleLabel !== "" && (
                          <span className={overdue ? "chip chip--overdue" : "chip chip--schedule"}>
                            ◫ {scheduleLabel}
                          </span>
                        )}
                        {task.recurringDays > 0 && <span className="chip">↻ {task.recurringDays}d</span>}
                        {blocker && <span className="chip chip--blocked">⊘ Blocked by {blocker.title}</span>}
                        {blockingCount > 0 && (
                          <span className="chip chip--blocking">Blocks {blockingCount}</span>
                        )}
                        {comments > 0 && <span className="chip">💬 {comments}</span>}
                        {task.url && (
                          <a href={task.url} target="_blank" rel="noreferrer" className="chip chip--link">
                            Link ↗
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="task-row__actions">
                      {assignee && (
                        <span
                          className="avatar-badge avatar-badge--xs"
                          title={`Assigned to ${assignee.name}`}
                        >
                          {assignee.initials}
                        </span>
                      )}
                      {!isDone && status !== "now" && (
                        <form action={moveTaskBucket} className="inline-form">
                          <input type="hidden" name="id" value={task.id} />
                          <input type="hidden" name="statusBucket" value="now" />
                          <button className="btn btn--subtle btn--xs" title="Move to Now">
                            Now
                          </button>
                        </form>
                      )}
                      {!isDone && (
                        <form action={snoozeTask} className="inline-form">
                          <input type="hidden" name="id" value={task.id} />
                          <input type="hidden" name="days" value={1} />
                          <button className="btn btn--subtle btn--xs" title="Snooze 1 day">
                            +1d
                          </button>
                        </form>
                      )}
                      <Link href={`/?${inspectQuery}`} className="btn btn--subtle btn--xs">
                        {"Edit"}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </Live>
      </main>

      {/* URL-Addressable Slide-Over Task Inspector (?task=<id>) */}
      {selectedTask && selectedRawTask && (
        <aside className="todo-inspector" aria-label="Task inspector">
          <div className="inspector__top">
            <div className="task-row__meta">
              <span className="chip">{selectedTask.completedAt ? "completed" : selectedStatus}</span>
              {selectedTask.visibility === "team" && <span className="chip chip--team">◈ Team</span>}
              <Link href={`/tasks/${selectedTask.slug}`} className="chip chip--link">
                Full page ↗
              </Link>
            </div>
            <Link
              id="inspector-close-link"
              href={`/?${closeInspectorQuery}`}
              className="inspector__close"
              title="Close inspector"
            >
              ✕
            </Link>
          </div>

          <>
            <div className="inspector__quickbar">
              <form action={toggleTask} className="inline-form">
                <input type="hidden" name="id" value={selectedTask.id} />
                <button className="btn btn--primary btn--xs">
                  {selectedTask.completedAt ? "Reopen task" : "Complete"}
                </button>
              </form>
              {selectedTask.completedAt === null && selectedTask.recurringDays > 0 && (
                <form action={completeAndStopRecurring} className="inline-form">
                  <input type="hidden" name="id" value={selectedTask.id} />
                  <button className="btn btn--subtle btn--xs">Complete &amp; stop recurring</button>
                </form>
              )}
              {selectedTask.completedAt === null && (
                <form action={snoozeTask} className="inline-form">
                  <input type="hidden" name="id" value={selectedTask.id} />
                  <input type="hidden" name="days" value={7} />
                  <button className="btn btn--subtle btn--xs">Snooze +7d</button>
                </form>
              )}
              <form action={deleteTask} className="inline-form">
                <input type="hidden" name="id" value={selectedTask.id} />
                <button className="btn btn--danger btn--xs">Trash</button>
              </form>
            </div>

            {/* Interactive Subtask Checklist Island */}
            <ChecklistEditor taskId={selectedTask.id} initialItems={selectedChecklistItems} />

            <form action={updateTask} className="inspector__card">
              <input type="hidden" name="id" value={selectedTask.id} />

              <div className="inspector__field">
                <label className="inspector__label" htmlFor="edit-title">
                  Title
                </label>
                <input
                  id="edit-title"
                  name="title"
                  className="field-input"
                  required
                  maxLength={240}
                  defaultValue={selectedTask.title}
                />
              </div>

              <div className="inspector__field">
                <label className="inspector__label" htmlFor="edit-notes">
                  Short notes
                </label>
                <textarea
                  id="edit-notes"
                  name="notes"
                  className="field-textarea"
                  maxLength={600}
                  defaultValue={selectedTask.notes ?? ""}
                  placeholder="Concise summary shown in the task list…"
                />
              </div>

              <div className="inspector__field">
                <label className="inspector__label" htmlFor="edit-url">
                  Action URL
                </label>
                <input
                  id="edit-url"
                  name="url"
                  type="url"
                  className="field-input"
                  defaultValue={selectedTask.url ?? ""}
                  placeholder="https://…"
                />
              </div>

              <div className="inspector__grid">
                <div className="inspector__field">
                  <label className="inspector__label" htmlFor="edit-status">
                    Status bucket
                  </label>
                  <select id="edit-status" name="statusBucket" className="field-select">
                    <option value="inbox" selected={selectedStatus === "inbox"}>
                      Inbox
                    </option>
                    <option value="now" selected={selectedStatus === "now"}>
                      Now
                    </option>
                    <option value="follow-up" selected={selectedStatus === "follow-up"}>
                      Follow-up
                    </option>
                    <option value="later" selected={selectedStatus === "later"}>
                      Later
                    </option>
                  </select>
                </div>
                <div className="inspector__field">
                  <label className="inspector__label" htmlFor="edit-priority">
                    Priority
                  </label>
                  <select id="edit-priority" name="priority" className="field-select">
                    <option value="none" selected={selectedTask.priority === "none"}>
                      None
                    </option>
                    <option value="low" selected={selectedTask.priority === "low"}>
                      Low
                    </option>
                    <option value="medium" selected={selectedTask.priority === "medium"}>
                      Medium
                    </option>
                    <option value="high" selected={selectedTask.priority === "high"}>
                      High
                    </option>
                  </select>
                </div>
              </div>

              <div className="inspector__grid">
                <div className="inspector__field">
                  <label className="inspector__label" htmlFor="edit-visibility">
                    Visibility
                  </label>
                  <select id="edit-visibility" name="visibility" className="field-select">
                    <option value="private" selected={selectedTask.visibility === "private"}>
                      Private
                    </option>
                    <option value="team" selected={selectedTask.visibility === "team"}>
                      Shared with everyone signed in
                    </option>
                  </select>
                </div>
                <div className="inspector__field">
                  <label className="inspector__label" htmlFor="edit-assignee">
                    Assignee
                  </label>
                  <select id="edit-assignee" name="assigneeId" className="field-select">
                    <option value="" selected={selectedTask.assigneeId === null}>
                      Unassigned
                    </option>
                    <option
                      value={String(currentUserId)}
                      selected={selectedTask.assigneeId === currentUserId}
                    >
                      {currentUserName} (me)
                    </option>
                    {selectedTask.assigneeId !== null && selectedTask.assigneeId !== currentUserId && (
                      <option value={String(selectedTask.assigneeId)} selected>
                        User #{selectedTask.assigneeId}
                      </option>
                    )}
                  </select>
                </div>
              </div>

              <div className="inspector__field">
                <span className="inspector__label">Projects, Areas &amp; Resources</span>
                <ParaBucketPicker buckets={selectedPickerBuckets} initialCsv={selectedParaIds} />
              </div>

              <div className="inspector__grid">
                <div className="inspector__field">
                  <label className="inspector__label" htmlFor="edit-schedule">
                    Schedule date
                  </label>
                  <input
                    id="edit-schedule"
                    name="scheduledDate"
                    type="date"
                    className="field-input"
                    defaultValue={selectedTask.scheduledAt ? selectedTask.scheduledAt.slice(0, 10) : ""}
                  />
                </div>
                <div className="inspector__field">
                  <label className="inspector__label" htmlFor="edit-pending">
                    Promote to
                  </label>
                  <select id="edit-pending" name="pendingBucket" className="field-select">
                    <option value="now" selected={(selectedTask.pendingBucket ?? "now") === "now"}>
                      Now
                    </option>
                    <option value="inbox" selected={selectedTask.pendingBucket === "inbox"}>
                      Inbox
                    </option>
                    <option value="follow-up" selected={selectedTask.pendingBucket === "follow-up"}>
                      Follow-up
                    </option>
                    <option value="later" selected={selectedTask.pendingBucket === "later"}>
                      Later
                    </option>
                  </select>
                </div>
              </div>

              <div className="inspector__grid">
                <div className="inspector__field">
                  <label className="inspector__label" htmlFor="edit-recurring">
                    Repeat every (days)
                  </label>
                  <input
                    id="edit-recurring"
                    name="recurringDays"
                    type="number"
                    min={0}
                    max={3650}
                    className="field-input"
                    defaultValue={selectedTask.recurringDays}
                  />
                </div>
                <div className="inspector__field">
                  <label className="inspector__label" htmlFor="edit-blocker">
                    Blocked by
                  </label>
                  <select id="edit-blocker" name="blockedBy" className="field-select">
                    <option value="" selected={selectedTask.blockedBy === null}>
                      None (unblocked)
                    </option>
                    {selectedTask.blockedBy !== null &&
                      !blockerCandidates.some((c) => c.id === selectedTask.blockedBy) && (
                        <option value={String(selectedTask.blockedBy)} selected>
                          {currentBlockerOutsideCandidates
                            ? decodeWpText(currentBlockerOutsideCandidates.title)
                            : `Task #${selectedTask.blockedBy}`}
                        </option>
                      )}
                    {blockerCandidates.map((candidate) => (
                      <option
                        key={candidate.id}
                        value={String(candidate.id)}
                        selected={selectedTask.blockedBy === candidate.id}
                      >
                        {candidate.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button className="btn btn--primary">Save changes</button>
              {updateState.error && (
                <p role="alert" className="form-banner form-banner--error">
                  {updateState.error.message}
                </p>
              )}
              {updateState.result && (
                <p role="status" className="form-banner form-banner--ok">
                  Saved changes.
                </p>
              )}
            </form>

            {/* Progressive Move Helper (for touch / no-JS board fallback) */}
            {activeLayout === "board" && boardGroup !== "priority" && (
              <form action={moveTaskColumn} className="inspector__card">
                <input type="hidden" name="id" value={selectedTask.id} />
                <input type="hidden" name="groupBy" value={boardGroup} />
                <div className="inspector__field">
                  <label className="inspector__label" htmlFor="move-col-select">
                    Move card to column
                  </label>
                  <div className="checklist-add">
                    <select
                      id="move-col-select"
                      name="targetBucketId"
                      className="field-select checklist-add__input"
                    >
                      <option value="">Unassigned</option>
                      {allBuckets
                        .filter((b) => b.kind === boardGroup && b.parent > 0)
                        .map((b) => (
                          <option
                            key={b.id}
                            value={String(b.id)}
                            selected={selectedTask.bucketIds.includes(b.id)}
                          >
                            {b.name}
                          </option>
                        ))}
                    </select>
                    <button className="btn btn--subtle btn--xs">Move</button>
                  </div>
                </div>
              </form>
            )}
          </>

          {/* Native WordPress Comments for Task Notes & Discussion */}
          <section className="inspector__comments" aria-label="Task notes and discussion">
            <h2>Discussion</h2>
            <Comments for={selectedRawTask} />
          </section>
        </aside>
      )}
    </div>
  );
}

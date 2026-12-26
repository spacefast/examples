import { useEffect, useRef, useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import {
  Archive, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight,
  Circle, CircleCheck, CircleDashed, CircleDot, List, ListFilter, Pencil,
  Plus, RefreshCw, X,
} from "lucide-react";
import type { Query } from "spacepress/client";
import type { PostCommentInput, SaveProjectInput as Project, SaveTaskInput as Task } from "../sp/_generated/client/types";
import { client, useLive, useMutation, type AppProps } from "./client";

type Editor = { project: Project } | { task: Task };
const stages = { todo: "To do", doing: "In progress", done: "Done" };
const dayMs = 86400000;
const dateOf = (day: number) => new Date(day * dayMs);
const iso = (day: number) => dateOf(day).toISOString().slice(0, 10);
const dayOf = (isoDate: string) => Date.parse(isoDate) / dayMs;
const formatDay = (day: number, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) =>
  dateOf(day).toLocaleDateString("en-US", { timeZone: "UTC", ...options });
const message = (error: unknown) => error instanceof Error ? error.message : "Something went wrong. Refresh and try again.";
const newProject: Project = { id: 0, title: "", summary: "", archived: false, revision: 0 };

function localToday() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / dayMs;
}

// Every list is append-only and ordered by ID. Subscribe to each full page's
// successor so updates still reach tasks and discussions beyond the first 100.
const pageSize = 100;
const pageOrder = { orderBy: { id: "asc" }, limit: pageSize } as const;

function useRows<T>(read: (offset: number) => Query<T[]> | null) {
  const first = read(0);
  const { data, error, loading } = useLive(first);
  const key = data?.length === pageSize ? first?.key : undefined;
  const [tail, setTail] = useState<{ key: string; rows?: T[]; error?: string }>();

  useEffect(() => {
    if (!key) return;
    const pages: T[][] = [];
    const errors = new Set<number>();
    const stop: Array<() => void> = [];
    function subscribe(index: number) {
      const query = read((index + 1) * pageSize);
      if (!query || !key) return;
      stop[index] = query.subscribe((rows) => {
        pages[index] = rows;
        errors.delete(index);
        if (rows.length === pageSize && !stop[index + 1]) subscribe(index + 1);
        else if (!errors.size && pages.length === stop.length) setTail({ key, rows: pages.flat() });
      }, (problem) => {
        errors.add(index);
        setTail({ key, error: problem.message });
      });
    }
    subscribe(0);
    return () => stop.forEach((unsubscribe) => unsubscribe());
  }, [key]);

  const extra = key && tail?.key === key ? tail : undefined;
  return {
    rows: extra?.rows && data ? data.concat(extra.rows) : data ?? [],
    error: error?.message ?? extra?.error,
    loading: loading || (!!key && !extra),
  };
}

function Brand() {
  return <strong className="brand">
    <svg viewBox="0 0 30 28" width="30" height="28" aria-hidden="true">
      <path d="M1 22 7 6h6L7 22zm9 4L19 2h6l-9 24zm9-4 5-13h6l-5 13z" fill="currentColor"/>
    </svg>
    Interval
  </strong>;
}

function Person({ name }: { name: string }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("");
  return <span aria-hidden="true" className="avatar" data-color={name.charCodeAt(0) % 5}>{initials}</span>;
}

function Discussion({ task, locked }: { task: number; locked: boolean }) {
  const comments = useRows((offset) => client.messages.list({ ...pageOrder, where: { task }, offset }));
  const post = useMutation(client.actions.postComment);
  const [body, setBody] = useState("");
  const draft = useRef<PostCommentInput | null>(null);

  async function send(event: FormEvent) {
    event.preventDefault();
    if (post.pending) return;
    if (draft.current?.body !== body || draft.current.task !== task) {
      draft.current = { task, body, requestId: crypto.randomUUID() };
    }
    try {
      await post.mutate(draft.current);
      draft.current = null;
      setBody("");
    } catch {
      // The mutation hook shows the error. Keep this key for a retry of the same draft.
    }
  }

  return <section className="discussion">
    <h3>Discussion</h3>
    {comments.loading && <p role="status">Loading comments…</p>}
    {comments.error && <p role="alert">{comments.error} <button type="button" onClick={() => client.cache.invalidate("messages")}>Refresh</button></p>}
    {comments.rows.map((comment) => <article key={comment.id}>
      <Person name={comment.authorName}/>
      <div>
        <b>{comment.authorName}</b> <time>{comment.sentAt.slice(0, 16).replace("T", " ")} UTC</time>
        <p>{comment.body}</p>
      </div>
    </article>)}
    {post.error && <p role="alert">{post.error.message}</p>}
    {!locked && <form onSubmit={send} className="reply">
      <textarea aria-label="Comment" placeholder="Leave a comment" rows={2}
        value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} required disabled={comments.loading || post.pending}/>
      <button type="submit" disabled={post.pending || !body.trim()}>{post.pending ? "Posting…" : "Post comment"}</button>
    </form>}
  </section>;
}

function Inspector({ entry, owners, areas, locked, me, saving, error, close, save }: {
  entry: Editor; owners: string[]; areas: string[]; locked: boolean; me: string;
  saving: boolean; error: string; close: () => void; save: (entry: Editor) => void;
}) {
  const task = "task" in entry ? entry.task : undefined;
  const project = "project" in entry ? entry.project : undefined;
  const [owner, setOwner] = useState(task?.owner ?? "");
  const readOnly = locked && !!task;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const read = (key: string) => String(fields.get(key) ?? "").trim();
    const title = read("title");
    if (project) {
      save({ project: { ...project, title, summary: read("summary"), archived: fields.has("archived") } });
    }
    if (task) {
      const stage = read("stage");
      if (stage !== "todo" && stage !== "doing" && stage !== "done") return;
      save({ task: {
        ...task, title, stage, area: read("area"), owner: owner.trim(), details: read("details"),
        startDay: dayOf(read("start")), dueDay: dayOf(read("due")),
      } });
    }
  }
  return <Dialog.Root open onOpenChange={(open) => { if (!open && !saving) close(); }}>
    <Dialog.Portal>
      <Dialog.Backdrop className="backdrop"/>
      <Dialog.Popup className="inspector" aria-describedby={undefined}>
        <div className="inspector-header">
          <Dialog.Title>
            {task ? (task.id ? "Task details" : "New task") : (project?.id ? "Edit project" : "New project")}
          </Dialog.Title>
          <Dialog.Close className="icon" aria-label="Close" disabled={saving}><X/></Dialog.Close>
        </div>
        <form onSubmit={submit}>
          <fieldset disabled={readOnly || saving}>
            <label>{task ? "Task name" : "Project name"}
              <input name="title" defaultValue={task?.title ?? project?.title} maxLength={task ? 140 : 100} required/>
            </label>
            {project && <>
              <label>Brief<textarea aria-label="Brief" name="summary" defaultValue={project.summary} rows={4} maxLength={400}/></label>
              {!!project.id && <label className="archive"><input type="checkbox" name="archived" defaultChecked={project.archived}/> Archive project</label>}
            </>}
            {task && <>
              <div className="pair">
                <label>Workstream<input name="area" list="areas" defaultValue={task.area} maxLength={60} required/></label>
                <datalist id="areas">{areas.map((name) => <option key={name} value={name}/>)}</datalist>
                <label>Status
                  <select name="stage" aria-label="Status" defaultValue={task.stage}>
                    {Object.entries(stages).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
                  </select>
                </label>
              </div>
              <div className="owner">
                <label htmlFor="task-owner">Owner</label>
                <div className="field-actions">
                  <input id="task-owner" value={owner} onChange={(e) => setOwner(e.target.value)}
                    list="owners" placeholder="Unassigned" maxLength={80}/>
                  {!readOnly && <button type="button" onClick={() => setOwner(me)}>Assign me</button>}
                </div>
              </div>
              <datalist id="owners">{owners.map((name) => <option key={name} value={name}/>)}</datalist>
              <div className="pair">
                <label>Start date<input type="date" name="start" min="2000-01-01" max="2099-12-31" required defaultValue={iso(task.startDay)}/></label>
                <label>Due date<input type="date" name="due" min="2000-01-01" max="2099-12-31" required defaultValue={iso(task.dueDay)}/></label>
              </div>
              <label>Notes<textarea aria-label="Notes" name="details" rows={3} maxLength={3000} defaultValue={task.details}/></label>
            </>}
          </fieldset>
          {error && <p role="alert">{error}</p>}
          {!readOnly && <div className="actions">
            <Dialog.Close type="button" disabled={saving}>Cancel</Dialog.Close>
            <button type="submit" className="primary" disabled={saving}>
              {saving ? "Saving…" : task?.id || project?.id ? "Save changes" : task ? "Create task" : "Create project"}
            </button>
          </div>}
        </form>
        {task && task.id > 0 && <Discussion task={task.id} locked={readOnly}/>}
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>;
}

function ProjectMenu({ project, projects, choose, create, disabled }: {
  project?: Project; projects: Project[]; choose: (p: Project) => void; create: () => void; disabled: boolean;
}) {
  return <Menu.Root>
    <Menu.Trigger className="picker" disabled={disabled}>Projects <ChevronDown/></Menu.Trigger>
    <Menu.Portal>
      <Menu.Positioner align="start" sideOffset={8} style={{ zIndex: 5 }}>
        <Menu.Popup className="project-menu">
          <Menu.Item onClick={create}><Plus/> New project</Menu.Item>
          {projects.length > 0 && <Menu.Separator className="separator"/>}
          {projects.map((p) => <Menu.Item key={p.id} onClick={() => choose(p)}>
            {p.archived ? <Archive aria-label="Archived"/> : <Circle/>} <span>{p.title}</span>
            {p.id === project?.id && <Check/>}
          </Menu.Item>)}
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>;
}

function Dates({ first, count, today }: { first: number; count: number; today: number }) {
  return <div className="dates">
    {Array.from({ length: count }, (_, i) => {
      const day = first + i;
      return <div key={day} aria-current={day === today ? "date" : undefined} title={formatDay(day)}>
        <span>{formatDay(day, { weekday: "short" }).slice(0, 1)}</span><b>{dateOf(day).getUTCDate()}</b>
      </div>;
    })}
  </div>;
}

function Duration({ task, first, count, jump, open }: {
  task: Task; first: number; count: number; jump: () => void; open: () => void;
}) {
  const range = `${formatDay(task.startDay)} – ${formatDay(task.dueDay)}`;
  const left = Math.max(0, task.startDay - first);
  const end = Math.min(count, task.dueDay + 1 - first);
  if (end <= left) {
    return <button type="button" className={left ? "jump right" : "jump"} onClick={jump} aria-label={`Show dates for ${task.title}`}>
      {!left && <ChevronLeft/>}{formatDay(task.startDay)}{left > 0 && <ChevronRight/>}
    </button>;
  }
  return <button type="button" className={`duration ${task.stage}`} onClick={open} aria-label={`${task.title}, ${range}`}
    style={{ gridColumn: `${left + 1} / ${end + 1}` }} title={range}>
    {task.stage === "done" && <Check/>}
    {end - left > 2 && <span>{task.dueDay - task.startDay + 1} days</span>}
  </button>;
}

function Workspace({ me }: { me: string }) {
  const today = localToday();
  const plans = useRows((offset) => client.projects.list({ ...pageOrder, offset }));
  const projects = [...plans.rows].reverse();
  const [selected, setSelected] = useState<number>();
  const requested = Number(new URLSearchParams(location.search).get("project"));
  const project = selected
    ? projects.find((p) => p.id === selected)
    : projects.find((p) => p.id === requested) ?? projects.find((p) => !p.archived) ?? projects[0];
  const schedule = useRows((offset) => project
    ? client.tasks.list({ ...pageOrder, where: { project: project.id }, offset }) : null);
  const tasks = schedule.rows;
  const readError = plans.error ?? schedule.error;
  const loading = !readError && (plans.loading || schedule.loading || (!!selected && !project));
  const [editor, setEditor] = useState<Editor>();
  const [error, setError] = useState("");
  const sample = useMutation(client.actions.addSample);
  const saveProject = useMutation(client.actions.saveProject);
  const saveTask = useMutation(client.actions.saveTask);
  const saving = sample.pending || saveProject.pending || saveTask.pending;
  const [mode, setMode] = useState("timeline");
  const [first, setFirst] = useState(today - 5);
  const [days, setDays] = useState(14);
  const [ownerFilter, setOwnerFilter] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [folded, setFolded] = useState<string[]>([]);

  const areas = [...new Set(tasks.map((task) => task.area))];
  const owners = [...new Set(tasks.map((task) => task.owner).filter(Boolean))].sort();
  const done = tasks.filter((task) => task.stage === "done").length;
  const filtered = tasks.filter((task) => (!ownerFilter || task.owner === ownerFilter) && (!stageFilter || task.stage === stageFilter));
  const timeline = mode === "timeline";
  const month = (day: number) => formatDay(day, { month: "short" });
  const last = first + days - 1;
  const startYear = dateOf(first).getUTCFullYear();
  const endYear = dateOf(last).getUTCFullYear();
  const period = startYear !== endYear ? `${month(first)} ${startYear} – ${month(last)} ${endYear}`
    : month(first) === month(last) ? `${month(first)} ${endYear}` : `${month(first)} – ${month(last)} ${endYear}`;

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 760px)");
    const resize = () => {
      setDays(mobile.matches ? 7 : 14);
      setFirst(localToday() - (mobile.matches ? 2 : 5));
    };
    resize();
    mobile.addEventListener("change", resize);
    return () => mobile.removeEventListener("change", resize);
  }, []);

  // Once a plan is visible, another editor creating a project must not switch it.
  useEffect(() => {
    if (!plans.loading && !selected && project) setSelected(project.id);
  }, [plans.loading, selected, project?.id]);

  function reload() {
    setError("");
    client.cache.invalidate();
  }
  function clearFilters() {
    setOwnerFilter("");
    setStageFilter("");
    setFolded([]);
  }
  function choose(id: number) {
    const url = new URL(location.href);
    url.searchParams.set("project", String(id));
    history.replaceState(null, "", url);
    clearFilters();
    setFirst(today - (days === 7 ? 2 : 5));
    setSelected(id);
  }
  function edit(entry?: Editor) {
    setError("");
    setEditor(entry);
  }
  function addTask(area = areas[0] ?? "General") {
    if (!project) return;
    edit({ task: {
      id: 0, project: project.id, title: "", area, owner: "", details: "", stage: "todo",
      startDay: today, dueDay: today, revision: 0,
    } });
  }
  async function write(entry?: Editor) {
    if (saving) return;
    setError("");
    try {
      if (!entry) {
        const saved = await sample.mutate({ today });
        choose(saved.id);
      } else if ("project" in entry) {
        const { id, title, summary, revision, archived } = entry.project;
        const saved = await saveProject.mutate({ id, title, summary, revision, archived });
        choose(saved.id);
      } else {
        // SpacePress reads include server-owned metadata. Send only action fields back.
        const { id, project, title, area, owner, details, stage, startDay, dueDay, revision } = entry.task;
        const task = await saveTask.mutate({
          id, project, title, area, owner, details, stage, startDay, dueDay, revision,
        });
        if (editor) {
          clearFilters();
          if (task.dueDay < first || task.startDay > last) setFirst(Math.max(10957, task.startDay - 1));
        }
      }
      setEditor(undefined);
    } catch (e) {
      setError(message(e));
    }
  }

  const createProject = () => edit({ project: newProject });
  return <>
    <header className="mast">
      <div className="wrap">
        <Brand/>
        <ProjectMenu project={project} projects={projects} choose={(p) => choose(p.id)} create={createProject} disabled={saving || loading}/>
        <button type="button" className="icon refresh" aria-label="Refresh workspace" title="Refresh workspace"
          disabled={loading || saving} onClick={() => reload()}><RefreshCw/></button>
        <span title={me}><Person name={me}/></span>
      </div>
    </header>
    <main className="wrap" aria-busy={saving || loading}>
      {(error || readError) && !editor && <p role="alert">{error || readError} <button type="button" onClick={() => reload()}>Refresh</button></p>}
      {loading && <p role="status">Loading your workspace…</p>}
      {!loading && !readError && !project && <section className="welcome">
        <CalendarDays/>
        <h1>Plan a project</h1>
        <p>Give each task an owner and a place on the timeline.</p>
        <div className="actions">
          <button type="button" className="primary" disabled={saving} onClick={createProject}>New project</button>
          <button type="button" onClick={() => write()} disabled={saving}>Load sample project</button>
        </div>
      </section>}
      {!loading && !readError && project && <>
        <div className="project-heading">
          <div>
            <div className="title">
              <h1>{project.title}</h1>
              <button type="button" className="icon" disabled={saving} onClick={() => edit({ project })} aria-label="Edit project"><Pencil/></button>
            </div>
            {project.archived && <p>Archived. Edit this project to restore it.</p>}
            {project.summary && <p>{project.summary}</p>}
          </div>
          {tasks.length > 0 && <div className="progress">
            <span><b>{done} of {tasks.length}</b> complete</span>
            <progress aria-label="Project progress" value={done} max={tasks.length}/>
          </div>}
        </div>
        <div className="toolbar">
          <div className="modes">
            <button type="button" aria-pressed={timeline} onClick={() => setMode("timeline")}><CalendarDays/>Timeline</button>
            <button type="button" aria-pressed={!timeline} onClick={() => setMode("list")}><List/>List</button>
          </div>
          <button type="button" className="filter" aria-label="Filter tasks" aria-expanded={showFilters}
            onClick={() => setShowFilters((value) => !value)}>
            <ListFilter/><span>Filter</span>{(ownerFilter || stageFilter) && <b>•</b>}
          </button>
          {!project.archived && <button type="button" className="primary" onClick={() => addTask()} disabled={saving}><Plus/>Add task</button>}
        </div>
        {showFilters && <div className="filters">
          <select aria-label="Filter by owner" value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)}>
            <option value="">All owners</option>{owners.map((name) => <option key={name}>{name}</option>)}
          </select>
          <select aria-label="Filter by status" value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
            <option value="">All statuses</option>
            {Object.entries(stages).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
          </select>
          <button type="button" onClick={clearFilters}>Clear</button>
        </div>}
        {!filtered.length && <section className="empty">
          {tasks.length ? <><p>No tasks match these filters.</p><button type="button" onClick={clearFilters}>Clear filters</button></>
            : <p>{project.archived ? "This project has no tasks." : "Use Add task to start your schedule."}</p>}
        </section>}
        {filtered.length > 0 && <section aria-label="Tasks" className={timeline ? "schedule" : "schedule list"}>
          <div className="schedule-heading">
            <div className="range">
              {timeline ? <>
                <label className="jump-date" title="Jump to date">
                  <b>{period}</b>
                  <input aria-label="Jump to date" type="date" min="2000-01-01" max="2099-12-31"
                    value={iso(first)} onChange={(event) => {
                      if (event.target.value && event.target.validity.valid) setFirst(dayOf(event.target.value));
                    }}/>
                </label>
                <div>
                  <button type="button" className="icon" aria-label="Previous week" disabled={first <= 10957} onClick={() => setFirst(Math.max(10957, first - 7))}><ChevronLeft/></button>
                  <button type="button" onClick={() => setFirst(today - (days === 7 ? 2 : 5))}>Today</button>
                  <button type="button" className="icon" aria-label="Next week" disabled={last >= 47481} onClick={() => setFirst(Math.min(47481 - days + 1, first + 7))}><ChevronRight/></button>
                </div>
              </> : <b>Task</b>}
            </div>
            {timeline ? <Dates first={first} count={days} today={today}/>
              : <div className="list-meta"><span>Owner</span><span>Status</span><span>Due date</span></div>}
          </div>
          <div className="rows">
            {timeline && <div className="calendar-grid" aria-hidden="true">
              {Array.from({ length: days }, (_, i) => first + i).map((day) => <i key={day} className={day === today ? "today" :
                [0, 6].includes(dateOf(day).getUTCDay()) ? "weekend" : ""}/>)}
            </div>}
            {areas.map((area, index) => {
              const rows = filtered.filter((task) => task.area === area).sort((a, b) => a.startDay - b.startDay);
              if (!rows.length) return null;
              const closed = folded.includes(area);
              return <section className="stream" key={area} data-stream={index % 4}>
                <div className="group">
                  <button type="button" aria-expanded={!closed} onClick={() => setFolded(closed ? folded.filter((x) => x !== area) : [...folded, area])}>
                    {closed ? <ChevronRight/> : <ChevronDown/>}<i/>{area}<small>{rows.length}</small>
                  </button>
                  {!project.archived && <button type="button" className="icon" aria-label={`Add task to ${area}`} disabled={saving}
                    onClick={() => addTask(area)}><Plus/></button>}
                </div>
                {!closed && rows.map((task) => {
                  const open = () => { if (!saving) edit({ task }); };
                  const complete = task.stage === "done";
                  const Icon = complete ? CircleCheck : task.stage === "doing" ? CircleDot : CircleDashed;
                  return <div key={task.id} className={`task ${task.stage}`}>
                    <div className="task-name">
                      <button type="button" className="icon" aria-label={`${complete ? "Reopen" : "Complete"} ${task.title}`}
                        title={stages[task.stage]} disabled={project.archived || saving}
                        onClick={() => write({ task: { ...task, stage: complete ? "todo" : "done" } })}><Icon/></button>
                      <button type="button" onClick={open} className="task-title" disabled={saving} title={task.title}>{task.title}</button>
                      {timeline && task.owner && <span role="img" title={task.owner} aria-label={`Owner: ${task.owner}`}><Person name={task.owner}/></span>}
                    </div>
                    {timeline ? <div className="track">
                      <Duration task={task} first={first} count={days} open={open} jump={() => setFirst(Math.max(10957, task.startDay - 1))}/>
                    </div> : <button type="button" className="list-meta" onClick={open}>
                      <span>{task.owner || "Unassigned"}</span><span>{stages[task.stage]}</span><span>{formatDay(task.dueDay)}</span>
                    </button>}
                  </div>;
                })}
              </section>;
            })}
          </div>
        </section>}
      </>}
    </main>
    {editor && <Inspector entry={editor} areas={areas} owners={owners} locked={!!project?.archived} me={me}
      saving={saving} error={error} close={() => edit()} save={write}/>}
  </>;
}

export function App({ user, loginUrl }: AppProps) {
  if (!user || (user.role !== "editor" && user.role !== "admin")) {
    return <main className="welcome">
      <Brand/>
      <h1>Project workspace</h1>
      {user ? <p>Ask your Space administrator for editor access to see this team’s projects.</p> :
        <><p>Sign in as a team editor to plan work and discuss tasks.</p><a className="primary" href={loginUrl}>Sign in</a></>}
    </main>;
  }
  return <Workspace me={user.name}/>;
}

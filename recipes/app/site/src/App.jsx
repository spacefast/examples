import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Toolbar from "./components/Toolbar.jsx";
import Board from "./components/Board.jsx";
import ListView from "./components/ListView.jsx";
import TaskDrawer from "./components/TaskDrawer.jsx";
import { loadState, saveState, resetState } from "./lib/storage.js";
import { dueInfo, newId } from "./lib/util.js";
import { COLUMNS } from "./lib/constants.js";

const NO_FILTERS = { assignee: null, priority: null, label: null };

const isBlank = (t) =>
  !t.title.trim() && !t.description.trim() && !t.subtasks.length && !t.comments.length;

export default function App() {
  const [state, setState] = useState(loadState);
  const [view, setView] = useState(state.view || "board");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState("status");
  const [openId, setOpenId] = useState(null);
  const [removed, setRemoved] = useState(null); // { task, index } while Undo is offered
  const [said, setSaid] = useState("");
  const [today, setToday] = useState(() => new Date().toDateString());
  const refocus = useRef(null); // card to focus after it changes lane

  const { tasks, theme } = state;

  useEffect(() => {
    saveState({ ...state, view });
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      .setAttribute("content", theme === "dark" ? "#24231f" : "#d9d6cf");
  }, [state, view, theme]);

  // A board left open overnight redraws its due dates in the morning.
  useEffect(() => {
    const timer = setInterval(() => setToday(new Date().toDateString()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!refocus.current) return;
    document.querySelector(`[data-task="${refocus.current}"]`)?.focus();
    refocus.current = null;
  });

  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(() => setRemoved(null), 8000);
    return () => clearTimeout(timer);
  }, [removed]);

  const setTasks = useCallback(
    (update) => setState((s) => ({ ...s, tasks: update(s.tasks) })),
    []
  );

  const patchTask = useCallback(
    (id, fields) =>
      setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...fields } : t))),
    [setTasks]
  );

  const moveTask = useCallback(
    (id, status) => {
      patchTask(id, { status });
      setSaid(`Moved to ${COLUMNS.find((c) => c.id === status).name}`);
    },
    [patchTask]
  );

  // Shift + arrow on a focused card moves it one lane over.
  const nudgeTask = (task, step) => {
    const to = COLUMNS[COLUMNS.findIndex((c) => c.id === task.status) + step];
    if (!to) return;
    refocus.current = task.id;
    moveTask(task.id, to.id);
  };

  const closeTask = () => {
    refocus.current = openId;
    setTasks((ts) => ts.filter((t) => t.id !== openId || !isBlank(t)));
    setOpenId(null);
  };

  const deleteTask = (id) => {
    const index = tasks.findIndex((t) => t.id === id);
    if (!isBlank(tasks[index])) setRemoved({ task: tasks[index], index });
    setTasks((ts) => ts.filter((t) => t.id !== id));
    setOpenId(null);
  };

  const undoDelete = () => {
    refocus.current = removed.task.id;
    setTasks((ts) => ts.toSpliced(removed.index, 0, removed.task));
    setRemoved(null);
  };

  const addTask = (status = "todo") => {
    const id = newId("t");
    const task = {
      id,
      title: "",
      description: "",
      status,
      priority: "medium",
      assignee: null,
      labels: [],
      due: null,
      subtasks: [],
      comments: [],
      cover: null,
      createdAt: new Date().toISOString(),
    };
    setTasks((ts) => [task, ...ts]);
    setOpenId(id);
  };

  const clearFilters = () => {
    setFilters(NO_FILTERS);
    setQuery("");
  };

  const onReset = () => {
    if (!window.confirm("Reset board to sample tasks? Your changes will be cleared.")) return;
    const fresh = resetState();
    setState(fresh);
    setView(fresh.view);
    setOpenId(null);
    setRemoved(null);
    clearFilters();
  };

  // Search matches title, description and subtask titles.
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter((t) => {
      if (t.id === openId) return true; // the open task stays put while you edit it
      if (filters.assignee && t.assignee !== filters.assignee) return false;
      if (filters.priority && t.priority !== filters.priority) return false;
      if (filters.label && !t.labels.includes(filters.label)) return false;
      if (!q) return true;
      return [t.title, t.description, ...(t.subtasks || []).map((s) => s.title)]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [tasks, filters, query, openId]);

  const openTask = tasks.find((t) => t.id === openId);

  const stats = useMemo(() => {
    const count = (test) => tasks.filter(test).length;
    const done = count((t) => t.status === "done");
    return {
      active: count((t) => t.status === "in_progress" || t.status === "review"),
      done,
      overdue: count((t) => t.status !== "done" && dueInfo(t.due)?.days < 0),
      pct: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
    };
  }, [tasks, today]);

  return (
    <div className={`app app--${view}`}>
      <Toolbar
        stats={stats}
        view={view}
        setView={setView}
        theme={theme}
        toggleTheme={() =>
          setState((s) => ({ ...s, theme: s.theme === "dark" ? "light" : "dark" }))
        }
        onReset={onReset}
        query={query}
        setQuery={setQuery}
        filters={filters}
        setFilters={setFilters}
        clearFilters={clearFilters}
        onNew={() => addTask("todo")}
        counts={{ shown: filtered.length, total: tasks.length }}
      />

      <main className="content">
        {tasks.length > 0 && filtered.length === 0 ? (
          <div className="nomatch">
            <h2>No matching tasks</h2>
            <p>Clear a filter or search term to see all tasks.</p>
            <button className="btn" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        ) : view === "board" ? (
          <Board
            tasks={filtered}
            openId={openId}
            onOpen={setOpenId}
            onMove={moveTask}
            onNudge={nudgeTask}
            onAdd={addTask}
          />
        ) : (
          <ListView tasks={filtered} onOpen={setOpenId} sort={sort} setSort={setSort} />
        )}
      </main>

      {openTask && (
        <TaskDrawer
          key={openTask.id}
          task={openTask}
          onClose={closeTask}
          onPatch={patchTask}
          onDelete={deleteTask}
        />
      )}

      <div className="toast-slot" role="status">
        {removed && (
          <div className="toast">
            Task deleted
            <button onClick={undoDelete}>Undo</button>
          </div>
        )}
      </div>
      <p className="sr" aria-live="polite">{said}</p>
    </div>
  );
}

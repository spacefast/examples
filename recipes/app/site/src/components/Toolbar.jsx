import { useState } from "react";
import { MEMBERS } from "../lib/seed.js";
import { PRIORITY_ORDER, LABEL_ORDER, PRIORITIES, LABELS } from "../lib/constants.js";
import { IconBoard, IconList, IconSearch, IconPlus, IconSun, IconMoon, IconReset, IconFilter } from "./icons.jsx";

const GROUPS = [
  ["assignee", "People", MEMBERS.map((m) => [m.id, m.name])],
  ["priority", "Priority", PRIORITY_ORDER.map((id) => [id, PRIORITIES[id].name])],
  ["label", "Labels", LABEL_ORDER.map((id) => [id, LABELS[id].name])],
];

export default function Toolbar(props) {
  const { stats, view, setView, theme, toggleTheme, onReset, query, setQuery, counts } = props;
  const { filters, setFilters, clearFilters, onNew } = props;
  const [open, setOpen] = useState(false);

  const active = Object.values(filters).filter(Boolean).length;
  const quarter = Math.floor(new Date().getMonth() / 3) + 1;
  const narrowed = active > 0 || query.trim() !== "";

  return (
    <header className="bar">
      <div className="bar__name">
        <h1>Tasklane</h1>
        <p>Orbit, Q{quarter} mobile sprint</p>
      </div>

      <dl className="stats">
        <div><dt>In flight</dt><dd>{stats.active}</dd></div>
        <div><dt>Shipped</dt><dd>{stats.done}</dd></div>
        <div className={stats.overdue ? "late" : undefined}><dt>Overdue</dt><dd>{stats.overdue}</dd></div>
        <div><dt>Cycle done</dt><dd>{stats.pct}%</dd></div>
      </dl>

      <div className="search">
        <IconSearch size={18} />
        <input
          type="search"
          value={query}
          placeholder="Search tasks"
          aria-label="Search tasks"
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <button
        className={`btn bar__filters${active ? " btn--on" : ""}`}
        aria-expanded={open}
        aria-controls="filters"
        onClick={() => setOpen((o) => !o)}
      >
        <IconFilter size={18} />
        {active ? `Filters (${active})` : "Filters"}
      </button>

      <div className="views" role="group" aria-label="View">
        <button aria-pressed={view === "board"} onClick={() => setView("board")}>
          <IconBoard size={18} /> Board
        </button>
        <button aria-pressed={view === "list"} onClick={() => setView("list")}>
          <IconList size={18} /> List
        </button>
      </div>

      <div className="bar__tools">
        <button
          className="icon-btn"
          onClick={toggleTheme}
          title={theme === "dark" ? "Light theme" : "Dark theme"}
          aria-label={theme === "dark" ? "Light theme" : "Dark theme"}
        >
          {theme === "dark" ? <IconSun size={19} /> : <IconMoon size={19} />}
        </button>
        <button className="icon-btn" onClick={onReset} title="Reset sample tasks" aria-label="Reset sample tasks">
          <IconReset size={19} />
        </button>
      </div>

      <button className="btn btn--on bar__new" onClick={onNew}>
        <IconPlus size={18} /> New task
      </button>

      <div className="filters" id="filters" hidden={!open}>
        {GROUPS.map(([key, name, options]) => (
          <fieldset key={key}>
            <legend>{name}</legend>
            {options.map(([id, label]) => (
              <button
                key={id}
                aria-pressed={filters[key] === id}
                onClick={() => setFilters((f) => ({ ...f, [key]: f[key] === id ? null : id }))}
              >
                {label}
              </button>
            ))}
          </fieldset>
        ))}
      </div>

      {narrowed && (
        <div className="narrowed">
          <span role="status">Showing {counts.shown} of {counts.total} tasks</span>
          <button onClick={clearFilters}>Clear filters</button>
        </div>
      )}
    </header>
  );
}

import { useState } from "react";
import { Priority, Labels, Due } from "./Badges.jsx";
import { COLUMNS } from "../lib/constants.js";
import { memberById, progressOf, priorityOf } from "../lib/util.js";
import { IconChevron } from "./icons.jsx";

const SORTS = [
  ["status", "Status"],
  ["priority", "Priority"],
  ["due", "Due date"],
];
const columnName = (id) => COLUMNS.find((c) => c.id === id)?.name || id;
const dueTime = (t) => (t.due ? new Date(t.due).getTime() : Infinity);

export default function ListView({ tasks, onOpen, sort, setSort }) {
  const [collapsed, setCollapsed] = useState({});

  const sorted = [...tasks];
  if (sort === "priority")
    sorted.sort((a, b) => priorityOf(a.priority).rank - priorityOf(b.priority).rank);
  if (sort === "due") sorted.sort((a, b) => dueTime(a) - dueTime(b) || 0);

  // Sorted by status the table is split by lane; any other order is one run.
  const groups =
    sort === "status"
      ? COLUMNS.map((c) => ({ key: c.id, name: c.name, items: sorted.filter((t) => t.status === c.id) })).filter(
          (g) => g.items.length
        )
      : [{ key: "all", name: null, items: sorted }];

  const Head = ({ id, children }) => (
    <th scope="col" aria-sort={sort === id ? "ascending" : undefined}>
      <button onClick={() => setSort(id)}>{children}</button>
    </th>
  );

  return (
    <div className={`list${sort === "status" ? " list--grouped" : ""}`}>
      <label className="list__sort">
        Sort by
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          {SORTS.map(([id, name]) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </select>
      </label>

      <table>
        <thead>
          <tr>
            <th scope="col">Task</th>
            <Head id="status">Status</Head>
            <Head id="priority">Priority</Head>
            <th scope="col">Assignee</th>
            <Head id="due">Due</Head>
          </tr>
        </thead>
        {groups.map((g) => (
          <tbody key={g.key}>
            {g.name && (
              <tr className="group">
                <th scope="rowgroup" colSpan={5}>
                  <button
                    aria-expanded={!collapsed[g.key]}
                    onClick={() => setCollapsed((c) => ({ ...c, [g.key]: !c[g.key] }))}
                  >
                    <IconChevron size={18} />
                    {g.name} <span>{g.items.length}</span>
                  </button>
                </th>
              </tr>
            )}
            {!collapsed[g.key] &&
              g.items.map((t) => {
                const prog = progressOf(t);
                return (
                  <tr key={t.id} className="row">
                    <td className="row__task">
                      <button data-task={t.id} onClick={() => onOpen(t.id)}>{t.title || "Untitled task"}</button>
                      <span className="row__sub">
                        <Labels ids={t.labels} />
                        {prog && <span title={`${prog.done}/${prog.total} subtasks done`}>{prog.done}/{prog.total}</span>}
                      </span>
                    </td>
                    <td className="row__status">{columnName(t.status)}</td>
                    <td><Priority id={t.priority} /></td>
                    <td>{memberById(t.assignee)?.name || "Unassigned"}</td>
                    <td>
                      <Due task={t} />
                    </td>
                  </tr>
                );
              })}
          </tbody>
        ))}
      </table>
    </div>
  );
}

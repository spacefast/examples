import { dueInfo, shortDate, priorityOf, labelOf } from "../lib/util.js";

const BARS = { urgent: 4, high: 3, medium: 2, low: 1 };

// Four steps, like signal bars. The word always sits beside them.
export function Priority({ id }) {
  const p = priorityOf(id);
  return (
    <span className={`pri pri--${p.id}`}>
      <svg width="15" height="12" viewBox="0 0 15 12" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 4} y={9 - i * 3} width="3" height={3 + i * 3} className={i < BARS[p.id] ? "on" : ""} />
        ))}
      </svg>
      {p.name}
    </span>
  );
}

export function Labels({ ids }) {
  const names = ids.map((id) => labelOf(id)?.name).filter(Boolean);
  return names.length ? <span className="labels">{names.join(", ")}</span> : null;
}

export function Due({ task }) {
  const info = dueInfo(task.due);
  if (!info) return <span className="due">No date</span>;
  if (task.status === "done") return <span className="due">{shortDate(task.due)}</span>;
  return <span className={`due due--${info.tone}`}>{info.label}</span>;
}

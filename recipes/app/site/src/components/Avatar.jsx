import { memberById } from "../lib/util.js";

export default function Avatar({ id }) {
  const m = memberById(id);
  if (!m) return <span className="who who--none" role="img" aria-label="Unassigned" title="Unassigned" />;
  return (
    <span className="who" role="img" aria-label={m.name} title={`${m.name}, ${m.role}`}>
      {m.initials}
    </span>
  );
}

import { navigate } from "../hooks.js";

export function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

// An internal link that drives the hash router but still behaves like a real
// anchor (real href, keyboard + middle-click friendly).
export function Link({ to, className, children, ...rest }) {
  return (
    <a
      href={`#${to}`}
      className={className}
      onClick={(e) => {
        // Let modified clicks (new tab) behave normally.
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(`#${to}`);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

// Friendly, recoverable error panel.
export function ErrorState({ error, onRetry }) {
  return (
    <div className="state" role="alert">
      <h3>Could not load stories</h3>
      <p>{error?.message || "Try again in a moment."}</p>
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

import { Component, lazy, Suspense, useState, useSyncExternalStore, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { dateLabel, number, periods, report, signed } from "./energy.ts";
import { readings } from "./readings.ts";

const Trend = lazy(() => import("./Trend.tsx"));

class TrendBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p role="alert">
        The trend couldn’t load. <a href={location.href}>Reload this view</a>
      </p>
    ) : (
      this.props.children
    );
  }
}

function subscribe(refresh: () => void) {
  window.addEventListener("popstate", refresh);
  return () => window.removeEventListener("popstate", refresh);
}

function change(key: string, value: string) {
  const url = new URL(location.href);
  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  history.pushState(null, "", url);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

function Balance({ value }: { value: number }) {
  return <strong className={value < 0 ? "negative" : "positive"}>{signed(value)}</strong>;
}

function App() {
  const query = useSyncExternalStore(subscribe, () => location.search);
  const [expanded, setExpanded] = useState(false);
  const view = report(readings, new URLSearchParams(query));
  const { daily, dates, sites, depot, period, sort } = view;
  if (!daily.length)
    return (
      <main>
        <h1>Energy balance</h1>
        <p>No readings available.</p>
        {depot && <button onClick={() => change("depot", "")}>Show all depots</button>}
      </main>
    );
  const peak = Math.max(1, ...daily.map((row) => Math.abs(row.balance)));
  const points = daily
    .map(({ balance }, i) =>
      [(i * 480) / Math.max(1, daily.length - 1), 75 - (70 * balance) / peak].join(","),
    )
    .join(" ");

  return (
    <main>
      <header>
        <b>
          <svg width="30" height="28" viewBox="0 0 30 28" aria-hidden="true">
            <path d="M2 23 9 9m2 14L21 3m-1 20 7-14" stroke="currentColor" strokeWidth="4" />
          </svg>
          Relay
        </b>
        <span>Sample network</span>
      </header>
      <div className="toolbar">
        <h1>Energy balance</h1>
        <select aria-label="Depot" value={depot} onChange={(e) => change("depot", e.target.value)}>
          <option value="">All depots</option>
          {view.depots.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <div role="group" aria-label="Reporting period">
          {periods.map((days) => (
            <button
              key={days}
              aria-pressed={period === days}
              onClick={() => change("days", String(days))}
            >
              {days}d
            </button>
          ))}
        </div>
      </div>
      <section className="summary" aria-label="Net energy">
        <div>
          <div>
            {depot || "All depots"} · {dateLabel(dates[0])} – {dateLabel(dates.at(-1) ?? dates[0])}
          </div>
          <div className="total">
            {signed(view.balance)} <small>kWh</small>
          </div>
          <div>
            Generated {number(view.generation)} · Used {number(view.demand)}
          </div>
        </div>
        <div>
          <svg viewBox="0 0 480 150" role="img" aria-label="Daily net energy relative to zero">
            <defs>
              <linearGradient id="wash" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#8defcb" stopOpacity=".42" />
                <stop offset="1" stopColor="#8defcb" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 75H480" stroke="#90b0c1" strokeDasharray="4 6" />
            <polygon points={`0,75 ${points} 480,75`} fill="url(#wash)" />
            <polyline
              points={points}
              fill="none"
              stroke="#8defcb"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
          <button aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? "Hide daily readings" : "Explore daily readings"}
          </button>
        </div>
      </section>
      {expanded && (
        <TrendBoundary>
          <Suspense fallback={<p role="status">Loading readings…</p>}>
            <Trend key={depot + period} daily={daily} />
          </Suspense>
        </TrendBoundary>
      )}
      <div className="toolbar">
        <h2>Depot readings</h2>
        <select
          aria-label="Sort depots"
          value={sort}
          onChange={(e) => change("sort", e.target.value)}
        >
          <option value="balance">Highest balance</option>
          <option value="depot">Depot name</option>
        </select>
      </div>
      <table aria-label="Depot readings in kilowatt-hours">
        <thead>
          <tr>
            <th>Depot</th>
            <th>Generated</th>
            <th>Used</th>
            <th>Net kWh</th>
          </tr>
        </thead>
        <tbody>
          {sites.map((row) => (
            <tr key={row.depot}>
              <th scope="row">{row.depot}</th>
              <td>{number(row.generation)}</td>
              <td>{number(row.demand)}</td>
              <td>
                <Balance value={row.balance} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("Missing root element");
createRoot(root).render(<App />);

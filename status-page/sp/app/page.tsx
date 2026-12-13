import { f } from "spacepress";
import type { PageProps } from "spacepress/app";
import { readStatus } from "../read";
import "./radio.css";

export const template = "blank";
export const access = "anyone";
export const metadata = {
  title: "Daywave Status",
  description: "Service updates for Daywave radio listeners.",
};
export const search = { service: f.select(["Playback", "Search", "Library"]).optional() };

export default async function Status({ search }: PageProps) {
  const filter = search.service || "";
  const { demo, summary, history } = await readStatus(filter);
  return (
    <main className="radio">
      <header>
        <a href="/" className="brand">
          Daywave
        </a>
        <span>Radio status</span>
        <a href="/api/status">Status JSON</a>
      </header>
      {demo && <p className="demo">Demo station. All service updates are fictional.</p>}
      <section className="receiver" aria-label="Network status">
        <h1>
          {summary.overall === "Outage"
            ? "Service outage"
            : summary.overall === "Degraded"
              ? "Degraded service"
              : summary.overall === "Unreported"
                ? "Awaiting reports"
                : "All services operational"}
        </h1>
        <ul>
          {summary.components.map((item) => (
            <li key={item.service}>
              <span>{item.service}</span>
              <strong className={item.condition}>{item.condition}</strong>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="history">
        <h2 id="history">Incident history</h2>
        <nav aria-label="Filter updates">
          <a aria-current={filter ? "false" : "page"} href="/#history">
            All services
          </a>
          {summary.components.map((item) => (
            <a
              key={item.service}
              aria-current={filter === item.service ? "page" : "false"}
              href={`/?service=${item.service}#history`}
            >
              {item.service}
            </a>
          ))}
        </nav>
        <p>Latest updates first. Times in UTC.</p>
        {!history.length && <p>No published updates for this service yet.</p>}
        {history.map((item) => (
          <article key={item.publishedAt}>
            <div>
              <time>
                {item.publishedAt
                  ? item.publishedAt.slice(0, 16).replace("T", " ")
                  : "Time unavailable"}
              </time>
              <strong className={item.condition}>{item.condition}</strong>
            </div>
            <div>
              <b>{item.service}</b>
              <h3>{item.title}</h3>
              <p>{item.message}</p>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

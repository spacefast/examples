import { Live, type LayoutProps } from "spacepress/app";
import { readSummary } from "../../overview";
import "./guide.css";

export const template = "blank";

export default async function Guide({ children, user }: LayoutProps) {
  const staff = user?.role === "admin" || user?.role === "editor";
  const summary = staff ? await readSummary() : null;
  return (
    <main className="workspace-guide">
      {children}
      {summary && (
        <Live id="overview">
          <section aria-label="Workspace summary">
            <h2>Upcoming studio hours</h2>
            <dl>
              <div><dt>Available</dt><dd>{summary.open}</dd></div>
              <div><dt>Reserved</dt><dd>{summary.booked}</dd></div>
              <div><dt>Closed</dt><dd>{summary.closed}</dd></div>
            </dl>
          </section>
        </Live>
      )}
    </main>
  );
}

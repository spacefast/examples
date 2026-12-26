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
            <h2>Proof reviews</h2>
            <dl>
              <div><dt>Awaiting review</dt><dd>{summary.pending}</dd></div>
              <div><dt>Changes requested</dt><dd>{summary.changes}</dd></div>
              <div><dt>Approved</dt><dd>{summary.approved}</dd></div>
            </dl>
          </section>
        </Live>
      )}
    </main>
  );
}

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
            <h2>Response overview</h2>
            <dl>
              <div><dt>Forms</dt><dd>{summary.forms}</dd></div>
              <div><dt>Accepting responses</dt><dd>{summary.accepting}</dd></div>
              <div><dt>Responses</dt><dd>{summary.responses}</dd></div>
            </dl>
          </section>
        </Live>
      )}
    </main>
  );
}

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
            <h2>Active projects</h2>
            <dl>
              <div><dt>Projects</dt><dd>{summary.active}</dd></div>
              <div><dt>Tasks to start</dt><dd>{summary.todo}</dd></div>
              <div><dt>In progress</dt><dd>{summary.doing}</dd></div>
            </dl>
          </section>
        </Live>
      )}
    </main>
  );
}

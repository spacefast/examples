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
            <h2>Sales pipeline</h2>
            <dl>
              <div><dt>Open deals</dt><dd>{summary.openDeals}</dd></div>
              <div><dt>In review</dt><dd>{summary.inReview}</dd></div>
              <div><dt>Won</dt><dd>{summary.won}</dd></div>
            </dl>
          </section>
        </Live>
      )}
    </main>
  );
}

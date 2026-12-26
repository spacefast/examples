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
            <h2>Invoice ledger</h2>
            <dl>
              <div><dt>Active drafts</dt><dd>{summary.drafts}</dd></div>
              <div><dt>Active invoices</dt><dd>{summary.issued}</dd></div>
              <div><dt>Archived</dt><dd>{summary.archived}</dd></div>
            </dl>
          </section>
        </Live>
      )}
    </main>
  );
}

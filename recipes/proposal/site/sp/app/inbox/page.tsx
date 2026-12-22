import { Live } from "spacepress/app";
import { db } from "spacepress/server";
import "./inbox.css";

export const template = "blank";
export const access = "editor";
export const metadata = { title: "Signed proposals" };

export default async function Inbox() {
  const rows = await db.replies.list({ orderBy: { id: "desc" }, limit: 100 });
  return (
    <main className="inbox">
      <header>
        <h1>Signed proposals</h1>
        <a href="/inbox/export">Download CSV</a>
      </header>
      <Live id="replies">
        {rows.length === 0 && <p>No signed proposals yet. New acceptances appear here as they arrive.</p>}
        {rows.length === 100 && <p>Showing the newest 100. Download CSV for every signed proposal.</p>}
        <ul>
          {rows.map((row) => (
            <li key={row.id}>
              <dl>
                <div><dt>Reference</dt><dd>ACME-{String(row.id).padStart(4, "0")}</dd></div>
                <div><dt>Name</dt><dd>{row.name}</dd></div>
                <div><dt>Email</dt><dd>{row.email}</dd></div>
                <div><dt>Option</dt><dd>{row.tier}</dd></div>
                <div><dt>Price</dt><dd>${row.price}</dd></div>
                <div><dt>Proposal date</dt><dd>{row.sent}</dd></div>
                <div><dt>Valid until</dt><dd>{row.until}</dd></div>
                <div><dt>Signature</dt><dd>{row.signature}</dd></div>
                <div><dt>Received</dt><dd>{row.createdAt} UTC</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      </Live>
    </main>
  );
}

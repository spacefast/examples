import { Live } from "spacepress/app";
import { db } from "spacepress/server";
import "./inbox.css";

export const template = "blank";
export const access = "editor";
export const metadata = { title: "Subscribers" };

export default async function Inbox() {
  const rows = await db.replies.list({ orderBy: { id: "desc" }, limit: 100 });
  return (
    <main className="inbox">
      <header>
        <h1>Subscribers</h1>
        <a href="/inbox/export">Download CSV</a>
      </header>
      <Live id="replies">
        {rows.length === 0 && <p>No subscribers yet. New addresses appear here as readers sign up for Issue 02.</p>}
        {rows.length === 100 && <p>Showing the newest 100 subscribers. Download the CSV for the full list.</p>}
        <ul>
          {rows.map((row) => (
            <li key={row.id}>
              <dl>
                <div><dt>Email</dt><dd>{row.email}</dd></div>
                <div><dt>Received</dt><dd>{row.createdAt} UTC</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      </Live>
    </main>
  );
}

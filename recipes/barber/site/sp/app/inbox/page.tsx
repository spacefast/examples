import { Live } from "spacepress/app";
import { db } from "spacepress/server";
import "./inbox.css";

export const template = "blank";
export const access = "editor";
export const metadata = { title: "Chair requests" };

export default async function Inbox() {
  const rows = await db.replies.list({ orderBy: { id: "desc" }, limit: 100 });
  return (
    <main className="inbox">
      <header>
        <h1>Chair requests</h1>
        <a href="/inbox/export">Download CSV</a>
      </header>
      <Live id="replies">
        {rows.length === 0 && <p>No chair requests yet. New requests appear here as they arrive.</p>}
        {rows.length === 100 && <p>Showing the 100 newest requests. Download the CSV for the full list.</p>}
        <ul>
          {rows.map((row) => (
            <li key={row.id}>
              <dl>
                <div><dt>Name</dt><dd>{row.name}</dd></div>
                <div><dt>Phone</dt><dd>{row.phone}</dd></div>
                <div><dt>Service</dt><dd>{row.service}</dd></div>
                {row.barber && <div><dt>Barber</dt><dd>{row.barber}</dd></div>}
                {row.when && <div><dt>Preferred time</dt><dd>{row.when}</dd></div>}
                <div><dt>Received</dt><dd>{row.createdAt} UTC</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      </Live>
    </main>
  );
}

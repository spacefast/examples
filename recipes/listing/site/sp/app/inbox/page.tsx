import { Live } from "spacepress/app";
import { db } from "spacepress/server";
import "./inbox.css";

export const template = "blank";
export const access = "editor";
export const metadata = { title: "Tour requests" };

export default async function Inbox() {
  const rows = await db.replies.list({ orderBy: { id: "desc" }, limit: 100 });
  return (
    <main className="inbox">
      <header>
        <h1>Tour requests</h1>
        <a href="/inbox/export">Download CSV</a>
      </header>
      <Live id="replies">
        {rows.length === 0 && <p>No tour requests yet. New requests appear here.</p>}
        {rows.length === 100 && <p>Showing the newest 100. Download the CSV for all requests.</p>}
        <ul>
          {rows.map((row) => (
            <li key={row.id}>
              <dl>
                <div><dt>Name</dt><dd>{row.name}</dd></div>
                <div><dt>Phone</dt><dd>{row.phone}</dd></div>
                <div><dt>Email</dt><dd>{row.email}</dd></div>
                <div><dt>Date</dt><dd>{row.date}</dd></div>
                {row.time && <div><dt>Time</dt><dd>{row.time}</dd></div>}
                {row.message && <div><dt>Message</dt><dd>{row.message}</dd></div>}
                <div><dt>Received</dt><dd>{row.createdAt} UTC</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      </Live>
    </main>
  );
}

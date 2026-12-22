import { Live } from "spacepress/app";
import { db } from "spacepress/server";
import "./inbox.css";

export const template = "blank";
export const access = "editor";
export const metadata = { title: "Back room requests" };

export default async function Inbox() {
  const rows = await db.replies.list({ orderBy: { id: "desc" }, limit: 100 });
  return (
    <main className="inbox">
      <header>
        <h1>Back room requests</h1>
        <a href="/inbox/export">Download CSV</a>
      </header>
      <Live id="replies">
        {rows.length === 0 && <p>No back room requests yet. New requests appear here as they arrive.</p>}
        {rows.length === 100 && <p>Showing the 100 newest requests. Download the CSV for the full list.</p>}
        <ul>
          {rows.map((row) => (
            <li key={row.id}>
              <dl>
                <div><dt>Name</dt><dd>{row.name}</dd></div>
                <div><dt>Email</dt><dd>{row.email}</dd></div>
                <div><dt>Date</dt><dd>{row.date}</dd></div>
                {row.guests && <div><dt>Guests</dt><dd>{row.guests}</dd></div>}
                {row.notes && <div><dt>Notes</dt><dd>{row.notes}</dd></div>}
                <div><dt>Received</dt><dd>{row.createdAt} UTC</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      </Live>
    </main>
  );
}

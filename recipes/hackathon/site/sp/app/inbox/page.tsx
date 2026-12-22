import { Live } from "spacepress/app";
import { db } from "spacepress/server";
import "./inbox.css";

export const template = "blank";
export const access = "editor";
export const metadata = { title: "Registrations" };

export default async function Inbox() {
  const rows = await db.replies.list({ orderBy: { id: "desc" }, limit: 100 });
  return (
    <main className="inbox">
      <header>
        <h1>Registrations</h1>
        <a href="/inbox/export">Download CSV</a>
      </header>
      <Live id="replies">
        {rows.length === 0 && <p>No registrations yet. New entries appear here.</p>}
        {rows.length === 100 && <p>Showing the newest 100. Download the CSV for all registrations.</p>}
        <ul>
          {rows.map((row) => (
            <li key={row.id}>
              <dl>
                <div><dt>Name</dt><dd>{row.name}</dd></div>
                <div><dt>Email</dt><dd>{row.email}</dd></div>
                {row.school && <div><dt>School</dt><dd>{row.school}</dd></div>}
                {row.experience && <div><dt>Experience</dt><dd>{row.experience}</dd></div>}
                <div><dt>List</dt><dd>{row.event} {row.list}</dd></div>
                <div><dt>Received</dt><dd>{row.createdAt} UTC</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      </Live>
    </main>
  );
}

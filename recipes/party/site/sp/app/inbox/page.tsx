import { Live } from "spacepress/app";
import { db } from "spacepress/server";
import "./inbox.css";

export const template = "blank";
export const access = "editor";
export const metadata = { title: "RSVPs" };

export default async function Inbox() {
  const rows = await db.replies.list({ orderBy: { id: "desc" }, limit: 100 });
  return (
    <main className="inbox">
      <header>
        <h1>RSVPs</h1>
        <a href="/inbox/export">Download CSV</a>
      </header>
      <Live id="replies">
        {rows.length === 0 && <p>No RSVPs yet. New replies appear here.</p>}
        {rows.length === 100 && <p>Showing the newest 100. Download the CSV for all RSVPs.</p>}
        <ul>
          {rows.map((row) => (
            <li key={row.id}>
              <dl>
                <div><dt>Name</dt><dd>{row.name}</dd></div>
                <div><dt>Email</dt><dd>{row.email}</dd></div>
                <div><dt>Coming</dt><dd>{row.attendance}</dd></div>
                {row.guests && <div><dt>Guests</dt><dd>{row.guests}</dd></div>}
                {row.plusone && <div><dt>Plus one</dt><dd>{row.plusone}</dd></div>}
                {row.meal && <div><dt>Meal</dt><dd>{row.meal}</dd></div>}
                {row.song && <div><dt>Song</dt><dd>{row.song}</dd></div>}
                {row.message && <div><dt>Note</dt><dd>{row.message}</dd></div>}
                <div><dt>Party</dt><dd>{row.party}</dd></div>
                <div><dt>Received</dt><dd>{row.createdAt} UTC</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      </Live>
    </main>
  );
}

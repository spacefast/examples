import { Live, useFormState } from "spacepress/app";
import { db } from "spacepress/server";
import { setBed } from "../../replies";
import "./inbox.css";
import "./actions.css";

export const template = "blank";
export const access = "editor";
export const metadata = { title: "Plot waitlist" };

export default async function Inbox() {
  const update = useFormState(setBed);
  const rows = await db.replies.list({ orderBy: { id: "desc" }, limit: 100 });
  const changes = await db.beds.list({ limit: 48 });
  return (
    <main className="inbox">
      <header>
        <h1>Plot waitlist</h1>
        <a href="/inbox/export">Download CSV</a>
      </header>
      <form action={setBed} className="bed-form">
        <h2>Update the bed plan</h2>
        <label>Bed <input type="number" name="number" min={1} max={48} required /></label>
        <label>
          Status{" "}
          <select name="state">
            <option value="taken">Taken</option>
            <option value="open">Open</option>
            <option value="seasonal">Seasonal</option>
          </select>
        </label>
        <button type="submit">Update bed</button>
        {update.error && <p role="alert">{update.error.message}</p>}
        {update.result && <p role="status">Bed {update.result.number} is now {update.result.state} on the public plan.</p>}
      </form>
      <Live id="replies">
        {rows.length === 0 && <p>No plot waitlist entries yet. New entries appear here as they arrive.</p>}
        {rows.length === 100 && <p>Showing the 100 newest entries. Download the CSV for the full list.</p>}
        <ul>
          {rows.map((row) => (
            <li key={row.id}>
              <dl>
                <div><dt>Name</dt><dd>{row.name}</dd></div>
                <div><dt>Email</dt><dd>{row.email}</dd></div>
                {row.street && <div><dt>Street</dt><dd>{row.street}</dd></div>}
                {row.bed && <div><dt>Bed asked for</dt><dd>{row.bed}</dd></div>}
                {row.size && <div><dt>Bed size</dt><dd>{row.size}</dd></div>}
                {row.note && <div><dt>Note</dt><dd>{row.note}</dd></div>}
                <div><dt>Received</dt><dd>{row.createdAt} UTC</dd></div>
              </dl>
              {row.bed && !changes.some((change) => change.number === row.bed && change.state === "taken") && (
                <form action={setBed}>
                  <input type="hidden" name="number" value={row.bed} />
                  <input type="hidden" name="state" value="taken" />
                  <button type="submit">Mark bed {row.bed} as taken</button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </Live>
    </main>
  );
}

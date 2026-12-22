import { Live, useFormState } from "spacepress/app";
import { db } from "spacepress/server";
import { reviewReply } from "../../replies";
import "./inbox.css";

export const template = "blank";
export const access = "editor";
export const metadata = { title: "Pledges" };

export default async function Inbox() {
  const review = useFormState(reviewReply);
  const rows = await db.replies.list({ orderBy: { id: "desc" }, limit: 100 });
  return (
    <main className="inbox">
      <header>
        <h1>Pledges</h1>
        <a href="/inbox/export">Download CSV</a>
      </header>
      {review.error && <p role="alert">{review.error.message}</p>}
      <Live id="replies">
        {rows.length === 0 && <p>Nothing here yet. New entries wait here until you show them.</p>}
        {rows.length === 100 && <p>Showing the newest 100. The CSV has every entry.</p>}
        <ul>
          {rows.map((row) => (
            <li key={row.id}>
              <dl>
                <div><dt>Name</dt><dd>{row.name}{row.anonymous && " (anonymous on the wall)"}</dd></div>
                <div><dt>Email</dt><dd>{row.email}</dd></div>
                <div><dt>Pledge</dt><dd>${row.amount}</dd></div>
                {row.note && <div><dt>Note</dt><dd>{row.note}</dd></div>}
              </dl>
              <form action={reviewReply}>
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="show" value={row.approved ? "no" : "yes"} />
                <span>{row.approved ? "On the wall" : "Hidden"}</span>
                <button type="submit">{row.approved ? "Hide" : "Show on the wall"}</button>
              </form>
            </li>
          ))}
        </ul>
      </Live>
    </main>
  );
}

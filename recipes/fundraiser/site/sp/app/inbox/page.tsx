import { f } from "spacepress";
import { Live, useFormState, type PageProps } from "spacepress/app";
import { db } from "spacepress/server";
import { reviewReply } from "../../replies";
import "./inbox.css";
import "./actions.css";

export const search = { page: f.integer().default(1) };
export const template = "blank";
export const access = "editor";
export const metadata = { title: "Pledges" };

export default async function Inbox({ search: params }: PageProps<"inbox", typeof search>) {
  const review = useFormState(reviewReply);
  const total = await db.replies.count();
  const pages = Math.max(1, Math.ceil(total / 50));
  const page = Math.min(Math.max(1, params.page), pages);
  // Entries waiting for review come first, on every page.
  const rows = await db.replies.list({
    orderBy: { approved: "asc", id: "desc" },
    limit: 50,
    offset: (page - 1) * 50,
  });
  return (
    <main className="inbox">
      <header>
        <h1>Pledges</h1>
        <a href="/inbox/export">Download CSV</a>
      </header>
      {review.error && <p role="alert">{review.error.message}</p>}
      <Live id="replies">
        {rows.length === 0 && <p>No pledges yet. New pledges wait here until you show them.</p>}
        <ul>
          {rows.map((row) => (
            <li key={row.id}>
              <dl>
                <div><dt>Name</dt><dd>{row.name}{row.anonymous && " (anonymous on the wall)"}</dd></div>
                <div><dt>Email</dt><dd>{row.email}</dd></div>
                <div><dt>Pledge</dt><dd>${row.amount}</dd></div>
                {row.note && <div><dt>Note</dt><dd>{row.note}</dd></div>}
                <div><dt>Received</dt><dd>{row.createdAt} UTC</dd></div>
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
      {pages > 1 && (
        <nav aria-label="Pages">
          {page > 1 && <a href={`/inbox?page=${page - 1}`}>Previous</a>}{" "}
          Page {page} of {pages}{" "}
          {page < pages && <a href={`/inbox?page=${page + 1}`}>Next</a>}
        </nav>
      )}
    </main>
  );
}

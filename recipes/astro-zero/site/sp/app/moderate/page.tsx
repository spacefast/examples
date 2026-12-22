import { f } from "spacepress";
import { Live, useFormState, type PageProps } from "spacepress/app";
import { db } from "spacepress/server";
import { deleteComment, hideComment } from "../../comments";
import "./moderate.css";

export const template = "blank";
export const access = "editor";
export const metadata = { title: "Comments" };
export const search = { before: f.integer().optional() };

const pageSize = 50;

export default async function Moderate({ search: params }: PageProps<"moderate", typeof search>) {
  const hide = useFormState(hideComment);
  const remove = useFormState(deleteComment);
  const rows = await db.comments.list({
    where: { id: { lt: params.before ?? Number.MAX_SAFE_INTEGER } },
    columns: { id: true, post: true, name: true, body: true, hidden: true, createdAt: true },
    orderBy: { id: "desc" },
    limit: pageSize,
  });
  const last = rows.at(-1);
  return (
    <main className="moderate">
      <header>
        <h1>Comments</h1>
        <a href="/">Back to the blog</a>
      </header>
      {hide.error && <p role="alert">{hide.error.message}</p>}
      {remove.error && <p role="alert">{remove.error.message}</p>}
      <Live id="comments">
        {rows.length === 0 && <p>No comments here yet. New ones appear as they arrive.</p>}
        <ul>
          {rows.map((row) => (
            <li key={row.id}>
              <p className="byline">
                <strong>{row.name}</strong> on <a href={`/posts/${row.post}/`}>{row.post}</a>
              </p>
              <p className="body">{row.body}</p>
              <div className="actions">
                <span>{row.hidden ? "Hidden" : "Public"}</span>
                <form action={hideComment}>
                  <input type="hidden" name="id" value={row.id} />
                  <input type="hidden" name="hide" value={row.hidden ? "no" : "yes"} />
                  <button type="submit">{row.hidden ? "Show" : "Hide"}</button>
                </form>
                <form action={deleteComment}>
                  <input type="hidden" name="id" value={row.id} />
                  <button type="submit">Delete</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
        {rows.length === pageSize && last && <a href={`/moderate/?before=${last.id}`}>Older comments</a>}
      </Live>
    </main>
  );
}

import { f } from "spacepress";
import { Live, useFormState, type PageProps } from "spacepress/app";
import { home_url, wp_login_url } from "spacepress/server/wp";
import { addItem, canChange, setDone } from "../../items";

const PAGE_SIZE = 50;

export const search = { page: f.integer().default(1) };
export const metadata = {
  title: "The list",
  description: "A shared to-do list that updates as people change it.",
};

export default async function List({ db, search: params, user }: PageProps<"list", typeof search>) {
  const total = await db.items.count();
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, params.page), pages);
  const rows = await db.items.list({
    orderBy: { id: "desc" },
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });
  const added = useFormState(addItem);
  const changed = useFormState(setDone);
  return (
    <main>
      <h1>The list</h1>
      {user ? (
        <form className="add" action={addItem}>
          <input type="hidden" name="submissionId" value={crypto.randomUUID()} />
          <label htmlFor="title">What needs doing?</label>
          <div className="field">
            <input
              id="title"
              name="title"
              required
              maxLength={160}
              autoComplete="off"
              aria-describedby="add-note"
              defaultValue={added.error ? added.values.title : ""}
            />
            <button type="submit">Add</button>
          </div>
          <p id="add-note" className="note">Everyone who can open this page sees what you add.</p>
          {added.error && (
            <p role="alert">
              {added.error.code === "idempotency_mismatch"
                ? "Your first try was saved. Check the list before you add this one."
                : added.error.message}
            </p>
          )}
          {added.result && <p role="status">Added.</p>}
        </form>
      ) : (
        <p className="join">
          <a href={wp_login_url(home_url("/list/"))}>Sign in to add an item</a>
        </p>
      )}
      {changed.error && <p role="alert">{changed.error.message}</p>}
      <Live id="items">
        {total === 0 && (
          <p className="empty">
            {user ? "The list is empty. Add the first item above." : "The list is empty."}
          </p>
        )}
        <ul className="items">
          {rows.map((item) => (
            <li key={item.id} id={`item-${item.id}`} className={item.done ? "done" : "open"}>
              {canChange(user, item) ? (
                <form action={setDone}>
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="done" value={item.done ? "false" : "true"} />
                  <button
                    type="submit"
                    className="mark"
                    aria-label={(item.done ? "Reopen " : "Finish ") + item.title}
                  />
                </form>
              ) : (
                <span className="mark" role="img" aria-label={item.done ? "Done" : "Open"} />
              )}
              <span className="title">{item.title}</span>
              {canChange(user, item) && (
                <a href={`/list/${item.id}/`}>
                  Edit<span className="hidden"> {item.title}</span>
                </a>
              )}
            </li>
          ))}
        </ul>
        {pages > 1 && (
          <nav className="pages" aria-label="List pages">
            {page > 1 && <a href={`/list/?page=${page - 1}`}>Newer items</a>}
            <span>Page {page} of {pages}</span>
            {page < pages && <a href={`/list/?page=${page + 1}`}>Older items</a>}
          </nav>
        )}
      </Live>
    </main>
  );
}

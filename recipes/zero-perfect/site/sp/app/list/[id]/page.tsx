import { notFound, redirect, useFormState, type PageProps } from "spacepress/app";
import { canChange, deleteItem, renameItem } from "../../../items";

export const access = "authenticated";
export const metadata = { title: "Edit item" };

export default async function EditItem({ db, params, user }: PageProps<"list/[id]">) {
  const renamed = useFormState(renameItem);
  const removed = useFormState(deleteItem);
  if (renamed.result || removed.result) redirect("/list/", 303);
  if (!/^[1-9][0-9]{0,14}$/.test(params.id)) notFound();
  const item = await db.items.get(Number(params.id));
  if (!item) notFound();
  if (!canChange(user, item)) notFound();
  return (
    <main>
      <h1>Edit item</h1>
      {/* target="_top" loads the list as a full page after saving, so it keeps updating live. */}
      <form className="add" action={renameItem} target="_top">
        <input type="hidden" name="id" value={item.id} />
        <label htmlFor="title">What needs doing?</label>
        <div className="field">
          <input
            id="title"
            name="title"
            required
            maxLength={160}
            autoComplete="off"
            defaultValue={renamed.error ? renamed.values.title : item.title}
          />
          <button type="submit">Save</button>
        </div>
        {renamed.error && <p role="alert">{renamed.error.message}</p>}
      </form>
      <div className="actions">
        <a href="/list/">Back to the list</a>
        <form action={deleteItem} target="_top">
          <input type="hidden" name="id" value={item.id} />
          <button type="submit" className="danger">Delete item</button>
          {removed.error && <p role="alert">{removed.error.message}</p>}
        </form>
      </div>
    </main>
  );
}

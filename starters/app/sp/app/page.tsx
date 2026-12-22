import { useFormState } from "spacepress/app";
import { db } from "spacepress/server";
import { greet } from "../actions";
import "./base.css";

export default async function Home() {
  const notes = await db.notes.list({ columns: { title: true }, limit: 5 });
  const state = useFormState(greet);
  return (
    <main>
      <h1>Hello from Spacefast</h1>
      <p>Edit <code>sp/app/page.tsx</code> and save to see your change.</p>
      {notes.length === 0
        ? <p>No notes yet. Publish one in the editor.</p>
        : <ul>{notes.map((note) => <li>{note.title}</li>)}</ul>}
      <form action={greet}>
        <label htmlFor="name">Your name</label>
        <input id="name" name="name" defaultValue={state.values.name ?? ""} required maxLength={60} />
        <button type="submit">Say hello</button>
      </form>
      {state.result && <p role="status">{state.result.message}</p>}
      {state.error && <p role="alert">{state.error.fields.name ?? state.error.message}</p>}
    </main>
  );
}

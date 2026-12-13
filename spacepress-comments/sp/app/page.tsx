import { Live, useFormState } from "spacepress/app";
import { db } from "spacepress/server";
import { addComment } from "../comments";
import "./window.css";

export const template = "blank";
export const metadata = {
  title: "Window Seat",
  description: "A guestbook for the little things you spot on the way home.",
};

export default async function WindowSeat() {
  const notes = await db.comments.list({ orderBy: { id: "desc" }, limit: 20 });
  const posted = useFormState(addComment);
  return (
    <main className="window">
      <header>
        <img src="/tram.svg" width="160" height="96" alt="" />
        <h1>Window Seat</h1>
        <p>A guestbook for the little things you spot on the way home.</p>
      </header>

      <form action={addComment}>
        <label htmlFor="message">What did you see today?</label>
        <textarea
          id="message"
          name="message"
          required
          maxLength={280}
          rows={3}
          placeholder="A dog riding the bus with a tennis ball in its mouth…"
          defaultValue={posted.error ? posted.values.message : ""}
        />
        <div className="signature">
          <label>
            Nickname
            <input
              name="nickname"
              required
              maxLength={32}
              placeholder="Early bird"
              defaultValue={posted.error ? posted.values.nickname : ""}
            />
          </label>
          <button type="submit">Post note</button>
        </div>
        <p className="hint">Notes are public. Leave out personal details.</p>
        {posted.error && <p role="alert">{posted.error.message}</p>}
        {posted.result && <p role="status">Your note is on the board.</p>}
      </form>

      <section aria-labelledby="latest">
        <h2 id="latest">Along the way</h2>
        <Live id="window-notes">
          {notes.length === 0 && <p>No notes yet. Share a sighting to start the board.</p>}
          <ol>
            {notes.map((note) => (
              <li key={note.id}>
                <strong>{note.nickname}</strong>
                <p>{note.message}</p>
              </li>
            ))}
          </ol>
        </Live>
      </section>
    </main>
  );
}

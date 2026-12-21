import { useFormState, type PageProps } from "spacepress/app";
import { db } from "spacepress/server";
import { join, lunch, shifts } from "../roster";
import "./club.css";

export const template = "blank";
export const access = "anyone";
export const metadata = {
  title: "Sunday Soup Club",
  description: "Help cook, serve or clean up at the neighborhood lunch.",
};

export default async function Roster({ user }: PageProps<"">) {
  const claimed = await db.system.signups.list({
    where: { slot: { in: shifts.map((shift) => shift.id) } },
    columns: { slot: true },
    limit: shifts.length,
  });
  const slots = claimed.map((row) => row.slot);
  const open = shifts.filter((shift) => !slots.includes(shift.id));
  const signup = useFormState(join);
  return (
    <main className="club">
      <header>
        <div>
          <p>{lunch}</p>
          <h1>
            Sunday
            <br />
            Soup Club
          </h1>
          <p>
            Tomato soup, fresh bread and one long table. Lend a hand and stay for lunch at noon.
          </p>
        </div>
        <img src="/soup.svg" alt="" width="360" height="270" />
      </header>
      {(user?.role === "editor" || user?.role === "admin") && (
        <a className="club-link" href="/organizer/">Volunteer check-in</a>
      )}
      {signup.result && (
        <p role="status">
          You’re on the roster for {signup.result.title}, {signup.result.time}. Check in at the
          kitchen door.
        </p>
      )}
      <form action={join}>
        <input type="hidden" name="submissionId" value={signup.values.submissionId || crypto.randomUUID()} />
        <fieldset>
          <legend>
            Kitchen shifts{" "}
            <span>
              {open.length} of {shifts.length} open
            </span>
          </legend>
          {shifts.map((shift) => (
            <label key={shift.id} className={slots.includes(shift.id) ? "taken" : "shift"}>
              <input
                type="radio"
                name="slot"
                value={shift.id}
                required
                disabled={slots.includes(shift.id)}
              />
              <span>{shift.time}</span>
              <span>
                <strong>{shift.title}</strong>
                {shift.note}
              </span>
              <span>{slots.includes(shift.id) ? "Filled" : "Open"}</span>
            </label>
          ))}
        </fieldset>
        <aside>
          {signup.error && <p role="alert">{signup.error.message}</p>}
          {open.length > 0 ? (
            <div>
              <h2>Join the crew</h2>
              <p>Pick one open shift. Meet at the kitchen door ten minutes before you start.</p>
              <label htmlFor="nickname">Name or nickname</label>
              <input
                id="nickname"
                name="nickname"
                maxLength={40}
                required
                defaultValue={signup.error ? signup.values.nickname : ""}
              />
              <p>Only the organizers see your name.</p>
              <button type="submit">Take this shift</button>
            </div>
          ) : (
            <div>
              <h2>Full crew!</h2>
              <p>Every shift is covered. Come join us for lunch at noon.</p>
            </div>
          )}
        </aside>
      </form>
    </main>
  );
}

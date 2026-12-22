import { useFormState } from "spacepress/app";
import { db } from "spacepress/server";
import { checkIn, lunch, shifts } from "../../roster";
import "../club.css";

export const template = "blank";
export const access = "editor";
export const metadata = { title: "Volunteer check-in · Sunday Soup Club" };

export default async function Organizer() {
  const claimed = await db.signups.list({
    where: { slot: { in: shifts.map((shift) => shift.id) } },
    columns: { slot: true, nickname: true, checkedIn: true },
    limit: shifts.length,
  });
  const here = claimed.filter((row) => row.checkedIn).length;
  const arrival = useFormState(checkIn);
  return (
    <main className="club organizer">
      <a className="club-link" href="/">Sunday Soup Club · Signup sheet</a>
      <header>
        <div>
          <p>{lunch}</p>
          <h1>Volunteer check-in</h1>
          <p>Mark each volunteer as they arrive at the kitchen door.</p>
        </div>
        <img src="/soup.svg" alt="" width="360" height="270" />
      </header>
      <section aria-labelledby="crew">
        <div className="crew-heading">
          <h2 id="crew">Kitchen shifts</h2>
          <span>{here} checked in · {claimed.length - here} expected · {shifts.length - claimed.length} open</span>
        </div>
        {arrival.error && <p role="alert">{arrival.error.message}</p>}
        {arrival.result && <p role="status">{arrival.result.title} checked in.</p>}
        <ul className="roll">
          {shifts.map((shift) => {
            const signup = claimed.find((row) => row.slot === shift.id);
            return (
              <li key={shift.id}>
                <span>{shift.time}</span>
                <strong>{shift.title}</strong>
                <span className="volunteer">{signup?.nickname}</span>
                {signup ? (
                  signup.checkedIn ? (
                    <span className="arrived">Checked in</span>
                  ) : (
                    <form action={checkIn}>
                      <input type="hidden" name="slot" value={shift.id} />
                      <span>Claimed</span>
                      <button type="submit" aria-label={`Check in ${signup.nickname} for ${shift.title}`}>Check in</button>
                    </form>
                  )
                ) : (
                  <span className="vacancy">Open</span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}

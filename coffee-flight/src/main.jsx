import { render } from "preact";
import { useState } from "preact/hooks";
import "@fontsource-variable/bricolage-grotesque";
import "./style.css";
import { advance, complete, observe, prepare, results, stages } from "./flight.js";

const prefix = "coffee-flight:v1:";
const id = location.pathname.split("/")[2];
const date = (flight) =>
  new Date(flight.created).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

function FlightBook() {
  const flights = Object.keys(localStorage)
    .filter((key) => key.startsWith(prefix))
    .map((key) => ({ id: key.slice(prefix.length), ...JSON.parse(localStorage.getItem(key)) }))
    .sort((a, b) => b.created - a.created);

  if (!flights.length) return null;
  return (
    <section class="book">
      <h2>Saved on this device</h2>
      {flights.map((flight) => (
        <a key={flight.id} href={`/flight/${flight.id}`}>
          <span>
            {date(flight)} · {flight.cups.length} cups
          </span>
          <b>{stages[flight.stage]}</b>
        </a>
      ))}
    </section>
  );
}

function Setup() {
  const [size, setSize] = useState(2);
  const [error, setError] = useState("");
  function start(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const samples = data.getAll("coffee").map((name, i) => ({
      name: name.trim(),
      pours: Number(data.getAll("pours")[i]),
    }));
    if (samples.some((sample) => !sample.name)) return setError("Name each coffee first.");
    try {
      const key = crypto.randomUUID();
      localStorage.setItem(prefix + key, JSON.stringify(prepare(samples)));
      location.replace(`/flight/${key}`);
    } catch {
      setError("Allow storage on this site to save a tasting.");
    }
  }

  return (
    <>
      <div class="desk">
        <div class="intro">
          <h1>
            Coffee
            <br />
            Flight
          </h1>
          <p>
            Pour, taste and score blind. See which coffee you liked best when the cups are revealed.
          </p>
          <img src="/cups.svg" alt="" />
        </div>
        <form onSubmit={start}>
          <h2>Set the table</h2>
          <p>
            Ask a friend to label the cups. Pour the same coffee twice to see how consistent your
            scores are.
          </p>
          {Array.from({ length: size }, (_, i) => (
            <div class="row" key={i}>
              <label>
                Coffee {i + 1}
                <input
                  name="coffee"
                  required
                  maxLength={70}
                  placeholder={["e.g. Kayanza", "e.g. Huila"][i] ?? "Coffee name"}
                />
              </label>
              <label>
                Pours
                <select name="pours" aria-label={`Pours for coffee ${i + 1}`}>
                  <option>1</option>
                  <option>2</option>
                  <option>3</option>
                </select>
              </label>
            </div>
          ))}
          <div class="actions">
            {size < 6 && (
              <button type="button" onClick={() => setSize(size + 1)}>
                + Add coffee
              </button>
            )}
            {size > 2 && (
              <button type="button" onClick={() => setSize(size - 1)}>
                Remove last
              </button>
            )}
          </div>
          <button class="primary">Make cup codes</button>
          <p class="hint">Saved only in this browser.</p>
          {error && <p role="alert">{error}</p>}
        </form>
      </div>
      <FlightBook />
    </>
  );
}

function Scorecard({ cup, update }) {
  return (
    <fieldset>
      <legend>Cup {cup.code}</legend>
      <label>
        Tasting notes
        <textarea
          rows="2"
          value={cup.notes}
          onInput={(e) => update({ notes: e.currentTarget.value })}
          placeholder="Aroma, texture, finish…"
        />
      </label>
      <div class="print-note">{cup.notes || "Notes"}</div>
      <div class="scores" role="group" aria-label={`Preference for cup ${cup.code}`}>
        {[0, 1, 2, 3, 4, 5, "skip"].map((score) => (
          <button
            key={score}
            aria-pressed={cup.score === score}
            onClick={() => update({ score: cup.score === score ? null : score })}
          >
            {score === "skip" ? "Skip" : score}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Notes({ cup }) {
  return (
    <div class="notes">
      <b>
        Cup {cup.code} · {cup.score === "skip" ? "Skipped" : `${cup.score}/5`}
      </b>
      <span>{cup.notes || "No notes"}</span>
    </div>
  );
}

function Session({ initial }) {
  const [flight, setFlight] = useState(initial);
  const [error, setError] = useState("");
  const { stage, cups, samples } = flight;

  function save(next) {
    try {
      if (localStorage.getItem(prefix + id) !== JSON.stringify(flight)) {
        setError("The saved flight changed in another tab. Reload for the latest version.");
        return;
      }
      localStorage.setItem(prefix + id, JSON.stringify(next));
      setFlight(next);
      setError("");
    } catch {
      setError("Changes could not be saved. Check browser storage and try again.");
    }
  }

  return (
    <section class="sheet">
      <header>
        <a href="/">Coffee Flight</a>
        <button onClick={() => window.print()}>
          Print {["host key", "blind sheet", "blind sheet", "results"][stage]}
        </button>
      </header>
      <h1>{["Label the cups", "Taste blind", "Scores locked", "Flight results"][stage]}</h1>
      <p>
        {date(flight)} · {cups.length} cups
      </p>
      {stage === 0 && (
        <>
          <p>
            Write one code on each cup and pour the coffee shown. Start tasting before handing over
            the screen. The key stays hidden until the reveal.
          </p>
          {samples.map(({ name }, i) => (
            <article key={i}>
              <h2>
                {i + 1}. {name}
              </h2>
              <strong>
                {cups
                  .filter((cup) => cup.sample === i)
                  .map((cup) => cup.code)
                  .join(" / ")}
              </strong>
            </article>
          ))}
        </>
      )}
      {stage === 1 && (
        <>
          <p>
            Score each cup from 0 (not for me) to 5 (a favorite), or skip it. Notes are optional.
            Locking makes your choices final.
          </p>
          {cups.map((cup) => (
            <Scorecard
              key={cup.code}
              cup={cup}
              update={(changes) => save(observe(flight, cup.code, changes))}
            />
          ))}
        </>
      )}
      {stage === 2 && cups.map((cup) => <Notes key={cup.code} cup={cup} />)}
      {stage === 3 && (
        <>
          <p>Each average uses the scores for that coffee, excluding skipped cups.</p>
          {results(flight).map(({ name, cups, count, mean }, i) => (
            <article key={i}>
              <h2>
                {i + 1}. {name}
              </h2>
              <strong>
                {count ? `${mean.toFixed(1)}/5` : "Unscored"} · {count} scored
              </strong>
              {cups.map((cup) => (
                <Notes key={cup.code} cup={cup} />
              ))}
            </article>
          ))}
        </>
      )}
      <footer>
        {error && <p role="alert">{error}</p>}
        {stage === 1 && (
          <p role="status">
            {cups.filter((cup) => cup.score !== null).length} of {cups.length} complete
          </p>
        )}
        {stage < 3 ? (
          <button
            class="primary"
            disabled={stage === 1 && !complete(flight)}
            onClick={() => {
              save(advance(flight));
              window.scrollTo(0, 0);
            }}
          >
            {["Start blind tasting", "Lock scores", "Reveal coffees"][stage]}
          </button>
        ) : (
          <a href="/">Set up another flight</a>
        )}
      </footer>
    </section>
  );
}

function App() {
  if (!id) return <Setup />;
  const saved = localStorage.getItem(prefix + id);
  return saved ? (
    <Session initial={JSON.parse(saved)} />
  ) : (
    <p>
      This flight is saved in another browser. <a href="/">Open your flight book</a>
    </p>
  );
}

const root = document.querySelector("main");
try {
  render(<App />, root);
} catch {
  root.textContent =
    "Couldn’t open the flight book. Check this browser’s saved data and storage permissions.";
}

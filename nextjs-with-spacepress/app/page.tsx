"use client";

import { useEffect, useState } from "react";

const films = [
  { id: "dunes", title: "Amber Dunes", label: "Road movie · 89 min" },
  { id: "lunar", title: "Lunar Taxi", label: "Sci-fi · 104 min" },
  { id: "pool", title: "Pool Season", label: "Comedy · 97 min" },
] as const;

type Film = (typeof films)[number];
type Results = Record<Film["id"], number>;
const actions = "/wp-json/spacepress/v1/actions";

async function results(): Promise<Results> {
  const response = await fetch(`${actions}/results`, { cache: "no-store" });
  if (!response.ok) throw new Error("Poll unavailable");
  const { data } = await response.json();
  if (!films.every(({ id }) => Number.isInteger(data?.[id]))) throw new Error("Missing counts");
  return data;
}

export default function Poll() {
  const [counts, setCounts] = useState<Results | null>(null);
  const [message, setMessage] = useState("Loading the poll…");
  const [pending, setPending] = useState(true);

  useEffect(() => {
    let active = true;
    results().then(
      (data) => {
        if (active) {
          setCounts(data);
          setMessage("Pick a film. Every vote counts, including repeat votes.");
          setPending(false);
        }
      },
      () => {
        if (active) setMessage("The poll is unavailable. Reload to try again.");
      },
    );
    return () => {
      active = false;
    };
  }, []);

  async function vote(film: Film) {
    setPending(true);
    setMessage(`Voting for ${film.title}…`);
    try {
      const response = await fetch(`${actions}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ film: film.id }),
      });
      if (response.status === 429) {
        setMessage("Too many votes. Give it a minute before voting again.");
        return;
      }
      if (!response.ok || (await response.json()).data?.film !== film.id) {
        throw new Error("Vote unconfirmed");
      }
      const updated = await results();
      setCounts(updated);
      setMessage(`Vote recorded for ${film.title}. Thanks!`);
    } catch {
      setMessage("Couldn’t confirm the new totals. Reload to check before voting again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <p role="status">{message}</p>
      <section aria-label="Friday shortlist">
        {films.map((film) => (
          <article key={film.id}>
            <div className={`poster ${film.id}`} aria-hidden="true" />
            <p>{film.label}</p>
            <h2>{film.title}</h2>
            <button type="button" disabled={pending} onClick={() => vote(film)}>
              <span>
                Vote <span className="sr-only">for {film.title}</span>↗
              </span>
              <span>
                {counts ? `${counts[film.id]} ${counts[film.id] === 1 ? "vote" : "votes"}` : "—"}
              </span>
            </button>
          </article>
        ))}
      </section>
    </>
  );
}

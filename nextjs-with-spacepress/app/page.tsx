"use client";

import * as React from "react";
import { createClient, SpacePressError } from "spacepress/client";
import { createHooks } from "spacepress/react";
import { SCHEMA } from "../sp/_generated/client/schema";
import type { Actions, ResultsOutput } from "../sp/_generated/client/types";
import { films, standings } from "./program";

const club = createClient<{ actions: Pick<Actions, "results" | "vote"> }>(SCHEMA);
const { useMutation } = createHooks(React);
type FilmId = (typeof films)[number]["id"];
const ballotKey = "screen-club:friday";

export default function Poll() {
  const [choice, setChoice] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState("");
  const [counts, setCounts] = React.useState<ResultsOutput>();
  const [readError, setReadError] = React.useState(false);
  const [refresh, reload] = React.useReducer((n) => n + 1, 0);

  React.useEffect(() => {
    function restoreChoice() {
      try {
        setChoice(localStorage.getItem(ballotKey + ":choice"));
      } catch {
        setNotice("Allow site storage to vote from this browser.");
      }
    }
    restoreChoice();
    function sync(event: StorageEvent) {
      if (event.key === ballotKey + ":choice" || event.key === null) {
        restoreChoice();
        setNotice("");
        reload();
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  React.useEffect(() => {
    let current = true;
    club.actions.results().then(
      (data) => {
        if (current) {
          setCounts(data);
          setReadError(false);
        }
      },
      () => {
        if (current) setReadError(true);
      },
    );
    return () => {
      current = false;
    };
  }, [refresh]);

  // Keep the lock until the server's answer is remembered. A second tab can
  // then change the same ballot without an older answer undoing its choice.
  const vote = useMutation((film: FilmId) =>
    navigator.locks.request(ballotKey, async () => {
      const ballot = localStorage.getItem(ballotKey) ?? crypto.randomUUID();
      localStorage.setItem(ballotKey, ballot);
      const confirmed = await club.actions.vote({ film, ballot });
      setChoice(confirmed.film);
      setNotice("");
      reload();
      try {
        localStorage.setItem(ballotKey + ":choice", confirmed.film);
      } catch {
        setNotice("Vote saved. This browser couldn’t remember your selection.");
      }
    }),
  );

  async function pick(film: FilmId) {
    try {
      if (!navigator.locks) {
        setNotice("Voting needs a browser with Web Locks on HTTPS or localhost.");
        return;
      }
      await vote.mutate(film);
    } catch (error) {
      if (error instanceof DOMException) {
        setNotice("Allow site storage to vote from this browser.");
        return;
      }
      setNotice(
        error instanceof SpacePressError && error.status === 429
          ? "Too many changes. Give it a minute before voting again."
          : "Couldn’t confirm your vote. Pick again to retry with the same ballot.",
      );
    }
  }

  const selected = films.find((film) => film.id === choice);
  return (
    <>
      <p role="status">
        {vote.pending
          ? "Saving your pick…"
          : notice ||
            (selected
              ? `Your pick is ${selected.title}. You can change it below.`
              : "One ballot per browser. Change your pick at any time.")}
      </p>
      <section className="lineup" aria-label="Friday shortlist">
        {films.map((film) => (
          <article key={film.id}>
            <div className={`poster ${film.id}`} aria-hidden="true" />
            <p className="details">{film.label}</p>
            <h2>{film.title}</h2>
            <p>{film.synopsis}</p>
            <button
              type="button"
              aria-pressed={choice === film.id}
              disabled={vote.pending || choice === film.id}
              onClick={() => pick(film.id)}
            >
              {choice === film.id ? "✓ Your pick ·" : selected ? "Switch to" : "Vote for"}{" "}
              {film.title}
            </button>
          </article>
        ))}
      </section>
      <section className="results" aria-labelledby="results">
        <div className="tools">
          <h2 id="results">Audience tally</h2>
          <button type="button" onClick={reload}>
            Refresh
          </button>
          {counts && !readError && (
            <button type="button" onClick={() => window.print()}>
              Print tally
            </button>
          )}
        </div>
        <div aria-live="polite">
          {readError && (
            <p>{counts ? "Showing the last tally." : "Tally unavailable."} Refresh to try again.</p>
          )}
          {!counts && !readError && <p>Loading ballots…</p>}
          {counts && <Tally counts={counts} />}
        </div>
      </section>
    </>
  );
}

function Tally({ counts }: { counts: ResultsOutput }) {
  const { rows, leaders, total } = standings(counts);
  if (!total) return <p>No votes yet. Cast the first ballot.</p>;
  return (
    <>
      <p>
        {leaders.length === 1 ? `${leaders[0].title} leads` : `${leaders.length}-way tie for first`}
        {" · "}
        {total} {total === 1 ? "ballot" : "ballots"} cast
      </p>
      <ol>
        {rows.map(({ id, title, votes }) => (
          <li key={id}>
            <span>{title}</span>
            <progress value={votes} max={total} aria-label={title} />
            <span>
              {votes} {votes === 1 ? "vote" : "votes"}
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

import { useEffect, useState } from "preact/hooks";
import { createClient } from "spacepress/client";
import { SCHEMA } from "../sp/_generated/client/schema";
import type { Collections } from "../sp/_generated/client/types";
import {
  conflicts,
  day,
  filter,
  readAgenda,
  savedWorkshops,
  timetable,
  type Workshop,
} from "./program";

const storageKey = `field-school:${day}:v1`;

export default function Schedule({ printed, live }: { printed: Workshop[]; live: boolean }) {
  const [published, setPublished] = useState<Workshop[]>([]);
  const [offline, setOffline] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [canSave, setCanSave] = useState(true);
  const [personal, setPersonal] = useState(false);
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);
  const [exportError, setExportError] = useState(false);

  useEffect(() => {
    setReady(true);
    try {
      setSaved(readAgenda(localStorage.getItem(storageKey)));
    } catch {
      setCanSave(false);
    }
    if (!live) return;

    const space = createClient<{ collections: Pick<Collections, "sessions"> }>(SCHEMA);
    return space.sessions
      .list({ where: { status: "published" }, orderBy: { startTime: "asc" }, limit: 100 })
      .subscribe(
        (rows) => {
          setPublished(rows);
          setOffline(false);
        },
        () => setOffline(true),
      );
  }, [live]);

  const workshops = published.length ? timetable(printed, published) : printed;
  const agenda = savedWorkshops(workshops, saved);
  const timed = agenda.filter((workshop) => workshop.startTime);
  const visible = filter(personal ? agenda : workshops, query);

  function toggle(slug: string) {
    const next = saved.includes(slug) ? saved.filter((id) => id !== slug) : [...saved, slug];
    setSaved(next);
    if (!canSave) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      setCanSave(false);
    }
  }

  async function download() {
    try {
      const { calendar } = await import("./calendar");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([calendar(timed)], { type: "text/calendar" }));
      link.download = "field-school.ics";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      setExportError(false);
    } catch {
      setExportError(true);
    }
  }

  return (
    <section aria-labelledby="program">
      <div class="heading">
        <h2 id="program">Workshops</h2>
        {ready && <button onClick={() => window.print()}>Print schedule</button>}
      </div>
      <p class="source" role="status">
        {published.length ? "Live schedule" : "Printed program"}
        {offline && " · Can’t check for updates right now"}
        {" · 90 minutes each · British Summer Time"}
      </p>
      {ready && (
        <div class="tools">
          <div class="switch">
            <button aria-pressed={!personal} onClick={() => setPersonal(false)}>
              All
            </button>
            <button aria-pressed={personal} onClick={() => setPersonal(true)}>
              My day ({agenda.length})
            </button>
          </div>
          <input
            type="search"
            aria-label="Search workshops"
            placeholder="Workshop, tutor or place"
            value={query}
            onInput={(event) => setQuery(event.currentTarget.value)}
          />
        </div>
      )}
      <ol>
        {visible.map((workshop) => {
          const selected = saved.includes(workshop.slug);
          return (
            <li key={workshop.slug}>
              {workshop.startTime ? <time>{workshop.startTime}</time> : <span>Time TBA</span>}
              <div>
                <h3>{workshop.title}</h3>
                <span>
                  {workshop.speaker} · {workshop.location}
                </span>
                {selected && conflicts(workshop, agenda) && (
                  <strong>Overlaps another saved workshop</strong>
                )}
              </div>
              {ready && (
                <button
                  class="save"
                  aria-pressed={selected}
                  aria-label={`Save ${workshop.title}`}
                  onClick={() => toggle(workshop.slug)}
                >
                  {selected ? "✓ Saved" : "+ Save"}
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {!visible.length && (
        <p role="status">
          {query ? (
            <>
              No matches. <button onClick={() => setQuery("")}>Clear search</button>
            </>
          ) : (
            <>
              Save a workshop to plan your day.{" "}
              <button onClick={() => setPersonal(false)}>See all workshops</button>
            </>
          )}
        </p>
      )}
      {ready && (
        <div class="agenda">
          <p>
            {canSave
              ? "Saved in this browser only."
              : "Storage unavailable. Changes last until you reload."}{" "}
            Saving doesn’t reserve a place.
          </p>
          {timed.length < agenda.length && <p>Workshops without times stay off the calendar.</p>}
          {timed.length > 0 && <button onClick={download}>Download my day (.ics)</button>}
          {exportError && <p role="alert">Download failed. Try again or print your schedule.</p>}
        </div>
      )}
    </section>
  );
}

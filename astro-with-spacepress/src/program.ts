import type { SessionRow } from "../sp/_generated/client/types.ts";

export type Workshop = Pick<SessionRow, "slug" | "title" | "speaker" | "location" | "startTime">;

// One summer Saturday on the British coast. All times are in BST.
export const day = "2027-06-12";
export const duration = 90 * 60_000;

// Editors can enter free text. Keep unscheduled workshops visible after the timed ones.
export function timetable(printed: Workshop[], published: Workshop[] = []) {
  // A published session can amend a printed slot or add a new one.
  const sessions = new Map(printed.map((row) => [row.slug, row]));
  for (const row of published) sessions.set(row.slug, row);
  return [...sessions.values()]
    .map(({ slug, title, speaker, location, startTime }) => {
      const time = startTime.trim();
      return {
        slug,
        title,
        speaker,
        location: location?.trim() || "Boathouse",
        startTime: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time) ? time.padStart(5, "0") : "",
      };
    })
    .sort((a, b) => (a.startTime || "24:00").localeCompare(b.startTime || "24:00"));
}

export function start(workshop: Workshop) {
  return Date.parse(`${day}T${workshop.startTime}:00+01:00`);
}

export function conflicts(workshop: Workshop, agenda: Workshop[]) {
  return agenda.some(
    (other) => other.slug !== workshop.slug && Math.abs(start(workshop) - start(other)) < duration,
  );
}

export function filter(workshops: Workshop[], query: string) {
  const term = query.trim().toLowerCase();
  return workshops.filter(({ title, speaker, location }) =>
    [title, speaker, location].some((text) => text?.toLowerCase().includes(term)),
  );
}

export function savedWorkshops(workshops: Workshop[], saved: string[]) {
  return workshops.filter((workshop) => saved.includes(workshop.slug));
}

export function readAgenda(value: string | null): string[] {
  const saved = JSON.parse(value ?? "[]");
  if (!Array.isArray(saved) || !saved.every((slug) => typeof slug === "string")) {
    throw new Error("Unreadable agenda");
  }
  return saved;
}

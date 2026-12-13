import { db } from "spacepress/server";
import { examples, services, snapshot, type Bulletin } from "./status";

async function updates(service: string, limit: number) {
  const selected: string[] = service ? [service] : services;
  return db.bulletins.list({
    where: { status: "published", service: { in: selected } },
    columns: { service: true, condition: true, publishedAt: true, title: true, message: true },
    orderBy: { publishedAt: "desc", id: "desc" },
    limit,
  });
}

function report(demo: boolean, latest: Bulletin[], history: Bulletin[]) {
  return { demo, summary: snapshot(latest), history };
}

export async function readStatus(filter: string) {
  const recent = await updates("", 20);
  if (!recent.length) {
    return report(
      true,
      examples,
      examples.filter((entry) => !filter || entry.service === filter),
    );
  }
  // An older outage must survive even if another service fills the entire history window.
  const playback = await updates("Playback", 1);
  const search = await updates("Search", 1);
  const library = await updates("Library", 1);
  return report(
    false,
    [...playback, ...search, ...library],
    filter ? await updates(filter, 20) : recent,
  );
}

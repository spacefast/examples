export const services = ["Playback", "Search", "Library"];

// Newest first, as returned by the published collection.
export const examples = [
  {
    service: "Search",
    title: "New episodes are slow to appear",
    message:
      "We’re catching up on a backlog of shows. You can still find new episodes on the station page.",
    condition: "Degraded",
    publishedAt: "2026-05-14T16:42:00.000Z",
  },
  {
    service: "Search",
    title: "Episode search unavailable",
    message: "Station search works. We’re rebuilding the episode index after a failed import.",
    condition: "Outage",
    publishedAt: "2026-05-14T16:05:00.000Z",
  },
  {
    service: "Playback",
    title: "Live streams are back",
    message:
      "All stations are playing normally again. Press play once more if your stream is paused.",
    condition: "Operational",
    publishedAt: "2026-05-13T09:21:00.000Z",
  },
  {
    service: "Playback",
    title: "Live radio keeps buffering",
    message: "We’re switching to a backup relay. Recorded shows are playing normally.",
    condition: "Degraded",
    publishedAt: "2026-05-13T09:12:00.000Z",
  },
  {
    service: "Library",
    title: "Saved shows are in sync",
    message:
      "The planned database move is complete. Your saved stations and shows are available on every device.",
    condition: "Operational",
    publishedAt: "2026-05-12T08:00:00.000Z",
  },
];

export type Bulletin = {
  service: string;
  condition: string;
  title: string;
  message: string;
  publishedAt: string | null;
};

export function snapshot(latest: Bulletin[]) {
  const components = services.map((service) => {
    const current = latest.find((entry) => entry.service === service);
    return { service, condition: current ? current.condition : "Unreported" };
  });
  const severity = ["Outage", "Degraded", "Unreported", "Operational"];
  const overall = severity.find((level) => components.some((item) => item.condition === level));
  return { overall, components };
}

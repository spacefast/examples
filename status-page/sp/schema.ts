import { collection, f } from "spacepress";

export const bulletins = collection(
  {
    title: f.text().min(1).max(100),
    service: f.select(["Playback", "Search", "Library"]),
    condition: f.select(["Operational", "Degraded", "Outage"]),
    message: f.text().min(1).max(500).ui({
      label: "Listener update",
      help: "Describe the impact, a workaround if available and what happens next.",
    }),
  },
  {
    label: "Service updates",
    title: "title",
    access: { read: "anyone", create: "editor", update: "editor", delete: false },
  },
);

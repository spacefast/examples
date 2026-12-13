import { collection, f, table } from "spacepress";
import { walks } from "./walks";

export const updates = collection(
  {
    title: f.text().min(1).max(100),
    walk: f
      .text()
      .validate(
        (slug) => walks.some((walk) => walk.slug === slug) || "Enter a published walk slug.",
      ),
    content: f.richText(),
  },
  {
    label: "Walk updates",
    title: "title",
    comments: { moderation: "first-time" },
    access: { read: "anyone", create: "editor", update: "editor", delete: false },
  },
);

export const reports = table(
  {
    walk: f.text().max(100),
    tide: f.select(["low", "high"]),
    seenAt: f.timestamp().defaultNow(),
  },
  { access: { read: "anyone", create: false, update: false, delete: false } },
).index(["walk", "tide"]);

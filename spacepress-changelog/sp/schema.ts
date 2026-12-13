import { collection, f, taxonomy } from "spacepress";

export const topics = taxonomy({}, { sync: "content/tags/*.json" });

export const changes = collection(
  {
    title: f.text(),
    slug: f.slug({ source: "title" }),
    date: f.date(),
    summary: f.text().min(1),
    tags: f.terms(topics),
  },
  {
    sync: "content/changes/*.json",
    feed: { date: "date", description: "summary", size: 20 },
  },
);

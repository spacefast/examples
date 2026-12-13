import { collection, f, query } from "spacepress";

export const sessions = collection(
  {
    title: f.text(),
    slug: f.slug({ source: "title" }),
    startTime: f.text(),
    speaker: f.text(),
    content: f.richText().optional(),
  },
  {
    label: "Sessions",
    title: "title",
    sync: "content/sessions/*.md",
    access: { read: "anyone", create: "editor", update: "editor", delete: "editor" },
  },
);

export const program = query({ access: "anyone" }, async ({ db }) =>
  db.sessions.list({
    where: { status: "published" },
    columns: { title: true, startTime: true, speaker: true },
    orderBy: { startTime: "asc" },
    limit: 20,
  }),
);

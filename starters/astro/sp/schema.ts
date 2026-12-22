import { collection, f } from "spacepress";

// Editors manage notes in Collections. Pages read them through db.notes.
export const notes = collection(
  {
    title: f.text().min(1).max(120),
    body: f.text().optional(),
  },
  {
    label: "Notes",
    title: "title",
    access: { read: "anyone", create: "editor", update: "editor", delete: "editor" },
  },
);

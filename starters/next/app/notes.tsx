"use client";

import { useEffect, useState } from "react";

type Note = { id: number; title: string };

export function Notes() {
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/wp-json/spacepress/v1/notes?limit=20", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Notes returned ${response.status}`);
        const body: { data: Note[] } = await response.json();
        setNotes(body.data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  if (failed) return <p role="alert">Notes couldn’t load. Reload to try again.</p>;
  if (!notes) return <p role="status">Loading notes…</p>;
  if (notes.length === 0) return <p>No notes yet. Publish one in the editor.</p>;
  return (
    <ul>
      {notes.map((note) => (
        <li key={note.id}>{note.title}</li>
      ))}
    </ul>
  );
}

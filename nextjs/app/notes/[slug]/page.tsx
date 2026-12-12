import type { Metadata } from "next";
import { notFound } from "next/navigation";

const notes = new Map([
  [
    "runtime-boundaries",
    {
      title: "Put the runtime where the answer changes",
      body: [
        "A server earns its keep when the request changes the answer. Think of a student checking a booking, or a reader returning to this page with a cookie.",
        "A reading list can stay in a file until the next edition. Build that list once and spend the server time on the parts that change for each reader.",
      ],
    },
  ],
]);

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const note = notes.get((await params).slug);
  return { title: note?.title ?? "Note not found" };
}

export default async function NotePage({ params }: Props) {
  const { slug } = await params;
  const note = notes.get(slug);
  if (!note) notFound();
  return (
    <article className="prose">
      <p className="eyebrow">Field note · {slug}</p>
      <h1>{note.title}</h1>
      {note.body.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <a href="/">← Back to dispatch</a>
    </article>
  );
}

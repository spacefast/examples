import { notFound, type PageProps } from "spacepress/app";

export default async function Update({ db, params }: PageProps<"changelog/[slug]">) {
  const item = await db.changes.get({ slug: params.slug });
  if (!item || item.status !== "published") notFound();
  return (
    <main>
      <a href="/changelog/">All updates</a>
      <h1>{item.title}</h1>
      <time dateTime={item.date}>{item.date}</time>
      <p>{item.summary}</p>
    </main>
  );
}

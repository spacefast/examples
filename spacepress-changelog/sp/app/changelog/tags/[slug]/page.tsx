import { notFound, type PageProps } from "spacepress/app";
import { Updates } from "../../../../components/Updates";

export default async function Archive({ db, params }: PageProps<"changelog/tags/[slug]">) {
  const tag = await db.topics.get({ slug: params.slug });
  if (!tag) notFound();
  return (
    <main>
      <h1>{tag.name}</h1>
      <a href="/changelog/">All updates</a>
      <a href={`/changelog/tags/${tag.slug}/feed/`}>Subscribe to {tag.name}</a>
      <Updates />
    </main>
  );
}

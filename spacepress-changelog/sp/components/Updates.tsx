import type { KindRow } from "spacepress";
import { CollectionLoop } from "spacepress/app";

function Entry({ item }: { item: KindRow<"changes", { tags: true }> }) {
  return (
    <article>
      <h2>
        <a href={`/changelog/${item.slug}/`}>{item.title}</a>
      </h2>
      <time dateTime={item.date}>{item.date}</time>
      <p>{item.summary}</p>
      {item.tags.map((tag) => (
        <a key={tag.id} href={`/changelog/tags/${tag.slug}/`}>
          {tag.name}
        </a>
      ))}
    </article>
  );
}

export function Updates() {
  return (
    <CollectionLoop
      kind="changes"
      where={{ status: "published" }}
      orderBy={{ date: "desc", slug: "asc" }}
      with={{ tags: true }}
      perPage={20}
      empty={<p>No updates yet.</p>}
    >
      {(item) => <Entry item={item} />}
    </CollectionLoop>
  );
}

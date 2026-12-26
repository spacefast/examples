import { f } from "spacepress";
import { notFound, type PageProps } from "spacepress/app";
import { dashboard, resolveSource } from "../../source";

export const search = { ref: f.text().optional() };

export default function Repository({ params, search }: PageProps<"[...source]", typeof search>) {
  if (params.source[0] === "api" || params.source[0] === "remix") notFound();
  const source = resolveSource(params.source.join("/"), search.ref ?? "");
  if (!source) notFound();
  return (
    <article>
      <h1>Remix this repository</h1>
      <p>{source.url}</p>
      {source.path ? <p>Folder — {source.path}</p> : null}
      {source.ref ? <p>Revision — {source.ref}</p> : null}
      <a className="button" rel="nofollow noreferrer" href={dashboard(source)}>
        Remix in Spacefast ↗
      </a>
    </article>
  );
}

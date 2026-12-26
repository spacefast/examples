import { notFound, type PageProps } from "spacepress/app";
import { findRemix } from "../../../remixes";

export default function Example({ params }: PageProps<"remix/[space]">) {
  const item = findRemix(params.space);
  if (!item) notFound();
  return (
    <article>
      <a href="/">← All examples</a>
      <h1>{item.title}</h1>
      <p>{item.summary}</p>
      <div className="actions">
        <a className="button" rel="nofollow noreferrer" href={item.remixUrl}>
          Remix in Spacefast ↗
        </a>
        {item.liveUrl ? <a href={item.liveUrl}>View example ↗</a> : null}
        <a href={item.repoUrl}>Source ↗</a>
      </div>
      <section className="agent">
        <div className="tools">
          <h2>Ask your agent</h2>
          <button id="copy">Copy prompt</button>
        </div>
        <pre id="prompt">{item.prompt}</pre>
        <a href={"/remix/" + item.space + "/prompt/"}>Plain text</a>
      </section>
    </article>
  );
}

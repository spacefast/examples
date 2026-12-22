import { essays } from "./essays";

// The short contents list under an essay and on the 404 page.
export function Contents({ current }: { current?: string }) {
  return (
    <nav className="more" aria-labelledby="more-title">
      <div className="section-head">
        <h2 id="more-title">In this edition</h2>
      </div>
      <ul>
        {essays.map(({ slug, title }) => (
          <li key={slug}>
            <a href={`/essays/${slug}/`} aria-current={slug === current ? "page" : undefined}>
              {title}
            </a>
          </li>
        ))}
      </ul>
      <a className="back" href="/">Back to index</a>
    </nav>
  );
}

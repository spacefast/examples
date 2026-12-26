import { catalog } from "../catalog.generated";

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Remix a project</h1>
        <form id="source" action="/api/resolve" method="get">
          <label htmlFor="git">Start from a public repository</label>
          <div className="field">
            <input
              id="git"
              name="git"
              placeholder="GitHub, GitLab or Spacefast URL"
              required
              maxLength={4096}
            />
            <button>Continue</button>
          </div>
          <p id="notice" role="status"></p>
          <a id="open" hidden rel="nofollow noreferrer">
            Remix this repository ↗
          </a>
        </form>
      </section>
      <section className="library">
        <div className="tools">
          <h2>Or pick an example</h2>
          <input
            type="search"
            aria-label="Filter examples"
            placeholder="Filter examples"
            id="filter"
          />
        </div>
        <div id="examples">
          {catalog.map((entry) => (
            <a className="row" key={entry.space} href={"/remix/" + entry.space + "/"}>
              <strong>{entry.title}</strong>
              <span>{entry.summary}</span>
              <small>{entry.kind}</small>
            </a>
          ))}
        </div>
        <p id="empty" hidden>
          No matches. Try a different name.
        </p>
      </section>
    </>
  );
}

import { essays } from "./essays";

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Three essays on tools and legibility</h1>
      </section>
      <section className="entries" aria-labelledby="entries-title">
        <div className="section-head">
          <h2 id="entries-title">In this edition</h2>
          <span>August 2026</span>
        </div>
        {essays.map(({ slug, title, summary }) => (
          <article key={slug}>
            <div>
              <h3>
                <a href={`/essays/${slug}/`}>{title}</a>
              </h3>
              <p>{summary}</p>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}

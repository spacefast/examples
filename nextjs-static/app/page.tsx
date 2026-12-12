import { essays } from "./essays";

export default function Home() {
  return (
    <>
      <section className="hero">
        <p className="eyebrow">A static journal · August 2026</p>
        <h1>Observations on tools, taste, and attention.</h1>
        <p className="lede">
          Three essays on the things we carry and the choices we make when we design them.
        </p>
      </section>
      <section className="entries" aria-labelledby="entries-title">
        <div className="section-head">
          <h2 id="entries-title">In this edition</h2>
          <span>08 / 2026</span>
        </div>
        {essays.map(({ slug, title, summary }, index) => (
          <article key={slug}>
            <span>{String(index + 1).padStart(3, "0")}</span>
            <div>
              <h3>
                <a href={`/essays/${slug}/`}>{title}</a>
              </h3>
              <p>{summary}</p>
            </div>
            <span aria-hidden="true">↗</span>
          </article>
        ))}
      </section>
    </>
  );
}

import { Comments, Content, notFound, useFormState, type PageProps } from "spacepress/app";
import { walks } from "../../../walks";
import { reportTide } from "../../../observations";

// An explicit access rule keeps the form's submission ID out of shared caches.
export const access = "anyone";

export function metadata({ params }: PageProps<"posts/[slug]">) {
  const walk = walks.find((item) => item.slug === params.slug);
  if (!walk) return { title: "Walk unavailable" };
  return { title: walk.title, description: walk.summary };
}

export default async function Walk({ params, db }: PageProps<"posts/[slug]">) {
  const walk = walks.find((item) => item.slug === params.slug);
  if (!walk) notFound();

  const updates = await db.updates.list({
    where: { status: "published", walk: walk.slug },
    orderBy: { publishedAt: "desc" },
    limit: 3,
  });
  const low = await db.reports.count({ where: { walk: walk.slug, tide: "low" } });
  const high = await db.reports.count({ where: { walk: walk.slug, tide: "high" } });
  const report = useFormState(reportTide);
  return (
    <main className="reading">
      <article>
        <a href="/">All walks</a>
        <h1>{walk.title}</h1>
        <p className="start">Start at {walk.start}</p>
        <p>{walk.opening}</p>
        {walk.stops.map((stop) => (
          <section key={stop.title}>
            <h2>{stop.title}</h2>
            <p>{stop.text}</p>
          </section>
        ))}
      </article>
      <section className="reports" aria-labelledby="reports">
        <h2 id="reports">Tide reports</h2>
        <p>
          Low tide <strong>{low}</strong> / High tide <strong>{high}</strong>
        </p>
        <form action={reportTide}>
          <input type="hidden" name="slug" value={walk.slug} />
          <input
            type="hidden"
            name="submissionId"
            value={report.values.submissionId || crypto.randomUUID()}
          />
          <label htmlFor="tide">What did you see on this walk?</label>
          <div className="controls">
            <select id="tide" name="tide" required>
              <option value="">Choose a tide</option>
              <option value="low">Low tide</option>
              <option value="high">High tide</option>
            </select>
            <button type="submit">Add report</button>
          </div>
          {report.error && <p role="alert">{report.error.message}</p>}
          {report.result && <p role="status">Thanks for reporting the tide.</p>}
        </form>
      </section>
      {updates.map((update) => (
        <article key={update.id}>
          <h2>{update.title}</h2>
          <Content value={update.content} />
          <Comments for={update} />
        </article>
      ))}
    </main>
  );
}

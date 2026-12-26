import { f } from "spacepress";
import { Link, Pagination, useFormState } from "spacepress/app";
import type { PageProps } from "./$types";
import { addHelpArticles } from "../../help";

// The editor form contains a session-bound submission token.
export const access = "anyone";
export const metadata = { title: "Workshop help · Tandem" };
export const search = { q: f.text().max(120).optional(), page: f.integer().min(1).max(10000).default(1) };

export default async function Help({ db, user, search: params }: PageProps<typeof search>) {
  const staff = user?.role === "admin" || user?.role === "editor";
  const seed = useFormState(addHelpArticles);
  const term = params.q?.trim() || "";
  const perPage = 10;
  const total = await db.articles.count({ where: { status: "published" }, search: term });
  const articles = await db.articles.list({
    where: { status: "published" }, search: term, orderBy: { title: "asc", id: "asc" },
    columns: { id: true, title: true, slug: true, summary: true },
    limit: perPage, offset: (params.page - 1) * perPage,
  });
  const empty = staff && !term && total === 0 && (await db.articles.count()) === 0;
  return (
    <section>
      <h1>Workshop help</h1>
      <form method="get" action="/help/" role="search">
        <input type="search" name="q" aria-label="Search articles" placeholder="Search articles" maxLength={120} value={term} />
        <button type="submit">Search</button>
      </form>
      {articles.map((item) => (
        <article key={item.id}>
          <h2><Link href={`/help/${item.slug}`}>{item.title}</Link></h2>
          <p>{item.summary}</p>
        </article>
      ))}
      {articles.length === 0 && (
        <p>{term ? "No matching articles." : "No articles here yet."} <a href="/">Ask the workshop</a></p>
      )}
      {(term || params.page > 1) && <Link href="/help">All articles</Link>}
      <Pagination page={params.page} pages={Math.ceil(total / perPage)} />
      {empty && (
        <form action={addHelpArticles}>
          <p>Publish two sample articles and save a third as a draft in Workshop help.</p>
          <button type="submit">Load sample articles</button>
          {seed.error && <p role="alert">{seed.error.message}</p>}
        </form>
      )}
    </section>
  );
}

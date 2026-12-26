import { Content, Link, notFound } from "spacepress/app";
import type { PageProps } from "./$types";

export async function metadata({ db, params }: PageProps) {
  const article = await db.articles.get({ slug: params.slug, status: "published" });
  if (!article) return { title: "Article unavailable" };
  return { title: article.title + " · Tandem", description: article.summary };
}

export default async function Article({ db, params }: PageProps) {
  const article = await db.articles.get({ slug: params.slug, status: "published" });
  if (!article) notFound();
  return (
    <article>
      <Link href="/help">All articles</Link>
      <h1>{article.title}</h1>
      <Content value={article.content} />
      <p><a href="/">Ask the workshop</a></p>
    </article>
  );
}

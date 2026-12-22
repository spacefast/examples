import type { Metadata } from "next";

export const metadata: Metadata = { title: "Colophon" };

export default function About() {
  return (
    <article className="prose">
      <h1>Colophon</h1>
      <p>
        Edition No. 12 was published in August 2026. It collects three short essays on product
        boundaries, legibility, and everyday tools.
      </p>
      <a className="back" href="/">Back to index</a>
    </article>
  );
}

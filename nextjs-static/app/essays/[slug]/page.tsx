import { notFound } from "next/navigation";
import { essays } from "../../essays";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return essays.map(({ slug }) => ({ slug }));
}

async function getEssay({ params }: Props) {
  const { slug } = await params;
  return essays.find((essay) => essay.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const { title, summary } = await getEssay(props);
  return { title, description: summary };
}

export default async function Essay(props: Props) {
  const { title, paragraphs } = await getEssay(props);
  return (
    <article className="prose">
      <p className="eyebrow">Edition No. 12 · Essay</p>
      <h1>{title}</h1>
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <a href="/">← Back to the index</a>
    </article>
  );
}

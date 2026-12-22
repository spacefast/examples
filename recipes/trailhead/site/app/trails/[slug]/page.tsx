import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { siteAcceleratorUrl } from "@spacefast/image";
import { Profile } from "@/components/profile";
import { trails } from "@/data/trails";
import { distanceLabel, elevationLabel } from "@/lib/units";

type PageProps = { params: Promise<{ slug: string }> };

/** Every route this page owns, resolved at build time. Nothing is rendered on demand. */
export function generateStaticParams() {
  return trails.map((trail) => ({ slug: trail.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const trail = trails.find((entry) => entry.slug === slug);
  if (!trail) return {};

  const description = `${trail.tagline} ${distanceLabel(trail.distanceKm)}, ${elevationLabel(
    trail.gainM,
  )} of climbing, ${trail.season}.`;

  return {
    title: trail.name,
    description,
    alternates: { canonical: `/trails/${trail.slug}/` },
    openGraph: {
      type: "article",
      title: `${trail.name}, ${trail.park}`,
      description,
      images: [
        {
          url: siteAcceleratorUrl(trail.photo.src, { resize: [1200, 630], quality: 82 }),
          width: 1200,
          height: 630,
          alt: trail.photo.alt,
        },
      ],
    },
  };
}

export default async function TrailPage({ params }: PageProps) {
  const { slug } = await params;
  const index = trails.findIndex((entry) => entry.slug === slug);
  const trail = trails[index];
  if (!trail) notFound();

  const previous = trails[index - 1];
  const next = trails[index + 1];
  const highPoint = trail.highPointNote
    ? `${elevationLabel(trail.highPointM)} at ${trail.highPointNote}`
    : elevationLabel(trail.highPointM);

  return (
    <main id="main">
      <article>
        <header className="trail-title">
          <h1>{trail.name}</h1>
          <p className="where">
            {trail.park}, {trail.country}
          </p>
          <p className="tagline">{trail.tagline}</p>
        </header>

        <Profile trail={trail} names="all" />

        <dl className="facts">
          <div>
            <dt>Distance</dt>
            <dd>{distanceLabel(trail.distanceKm)}</dd>
          </div>
          <div>
            <dt>Elevation gain</dt>
            <dd>{elevationLabel(trail.gainM)}</dd>
          </div>
          <div>
            <dt>High point</dt>
            <dd>{highPoint}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{trail.time}</dd>
          </div>
          <div>
            <dt>Shape</dt>
            <dd>{trail.shape}</dd>
          </div>
          <div>
            <dt>Difficulty</dt>
            <dd>{trail.difficulty}</dd>
          </div>
        </dl>

        <figure className="lead-photo">
          <Image src={trail.photo.src} alt={trail.photo.alt} width={2000} height={1125} sizes="100vw" quality={80} priority />
        </figure>

        <div className="columns">
          <div className="prose">
            {trail.intro.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </div>
          <aside>
            <h2>Season</h2>
            <p>{trail.season}</p>
            <h2>Trailhead</h2>
            <p>{trail.trailhead}</p>
          </aside>
        </div>

        <section className="route" aria-labelledby="route">
          <h2 id="route">The route</h2>
          <ol>
            {trail.route.map((leg) => (
              <li key={leg.name}>
                <div>
                  <Profile trail={trail} leg={leg.km} />
                  <p className="marker">{leg.marker}</p>
                </div>
                <div>
                  <h3>{leg.name}</h3>
                  <p>{leg.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="columns">
          <section aria-labelledby="before">
            <h2 id="before">Know before you go</h2>
            <ul className="notes">
              {trail.knowBefore.map((item) => (
                <li key={item.slice(0, 40)}>{item}</li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="access">
            <h2 id="access">Permits &amp; access</h2>
            <ul className="notes">
              {trail.access.map((item) => (
                <li key={item.slice(0, 40)}>{item}</li>
              ))}
            </ul>
          </section>
        </div>

        <figure className="second-photo">
          <Image
            src={trail.secondaryPhoto.src}
            alt={trail.secondaryPhoto.alt}
            width={1440}
            height={960}
            sizes="(min-width: 60rem) 60vw, 100vw"
            quality={75}
          />
          <figcaption>{trail.secondaryCaption}</figcaption>
        </figure>

        <nav className="pager" aria-label="More trails">
          {previous ? (
            <Link href={`/trails/${previous.slug}/`}>
              <span>Less climbing</span> {previous.name}
            </Link>
          ) : null}
          {next ? (
            <Link href={`/trails/${next.slug}/`}>
              <span>More climbing</span> {next.name}
            </Link>
          ) : null}
        </nav>
      </article>
    </main>
  );
}

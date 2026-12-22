import Image from "next/image";
import { TrailCard } from "@/components/trail-card";
import { SITE } from "@/data/site";
import { trails } from "@/data/trails";
import { kilometres, metres } from "@/lib/units";

const totalDistance = trails.reduce((sum, trail) => sum + trail.distanceKm, 0);
const totalGain = trails.reduce((sum, trail) => sum + trail.gainM, 0);
const nations = new Set(trails.map((trail) => trail.nation)).size;

export default function HomePage() {
  return (
    <main id="main">
      <section className="hero">
        <div className="hero-media">
          <Image
            src={SITE.heroPhoto.src}
            alt={SITE.heroPhoto.alt}
            fill
            sizes="100vw"
            quality={80}
            priority
          />
        </div>
        <div className="shell">
          <h1>Six walks worth the drive</h1>
          <p className="hero-lede">
            Real distances, real elevation, and real permit rules, plus what the trailhead sign
            leaves out. Pick a route and read the full notes before you go.
          </p>
          <dl className="hero-figures">
            <div>
              <dt>Trails</dt>
              <dd>{trails.length}</dd>
            </div>
            <div>
              <dt>On foot</dt>
              <dd>{kilometres(totalDistance)}</dd>
            </div>
            <div>
              <dt>Climbing</dt>
              <dd>{metres(totalGain)}</dd>
            </div>
            <div>
              <dt>Countries</dt>
              <dd>{nations}</dd>
            </div>
          </dl>
        </div>
        <p className="hero-credit">Photo: {SITE.heroPhoto.credit}</p>
      </section>

      <section className="section shell" id="trails">
        <div className="section-head">
          <h2>The trails</h2>
          <p>
            Half-day climbs to a four-day highland crossing. Every distance and elevation comes from
            the land manager.
          </p>
        </div>
        <ul className="trail-grid">
          {trails.map((trail, index) => (
            <TrailCard key={trail.slug} trail={trail} priority={index < 2} />
          ))}
        </ul>
      </section>

      <section className="section shell">
        <figure className="figure">
          <Image
            src={SITE.fieldPhoto.src}
            alt={SITE.fieldPhoto.alt}
            width={1440}
            height={960}
            sizes="(min-width: 56rem) 52rem, 100vw"
            quality={75}
          />
          <figcaption>
            None of these routes are secrets. They get busy by mid-morning, and every one is better
            at 7 a.m.
            <span className="credit">Photo: {SITE.fieldPhoto.credit}</span>
          </figcaption>
        </figure>
      </section>
    </main>
  );
}

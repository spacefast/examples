import Link from "next/link";
import { Profile } from "@/components/profile";
import { trails } from "@/data/trails";
import { distanceLabel, elevationLabel } from "@/lib/units";

export default function HomePage() {
  return (
    <main id="main">
      <header className="intro">
        <h1>Six walks worth the drive</h1>
        <p>
          Half-day climbs to a four-day highland crossing, least climbing first. Every profile uses
          the same height scale, with a line for each 100 m. Pick a route and read the full notes
          before you go.
        </p>
      </header>

      <ol className="trails" id="trails">
        {trails.map((trail) => (
          <li key={trail.slug}>
            <div className="trail-head">
              <h2>
                <Link href={`/trails/${trail.slug}/`}>{trail.name}</Link>
              </h2>
              <p>
                {trail.park}, {trail.country}
              </p>
            </div>
            <Profile trail={trail} names="high" />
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
                <dt>Time</dt>
                <dd>{trail.time}</dd>
              </div>
              <div>
                <dt>Difficulty</dt>
                <dd>{trail.difficulty}</dd>
              </div>
              <div>
                <dt>Season</dt>
                <dd>{trail.season}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>
    </main>
  );
}

import type { ProfilePoint, Trail } from "@/data/trails";
import { distanceLabel, elevationLabel, metres } from "@/lib/units";

const CONTOUR = 100;
const STEPS = 160;

type Props = {
  trail: Trail;
  /** Light one stretch of the walk and fade the rest. */
  leg?: [number, number];
  /** "high" names the high point only, "all" names every published point. */
  names?: "high" | "all";
};

/** Heights along the walk, eased between the known points without overshooting them. */
function heights({ profile, distanceKm }: Trail) {
  const slope = profile.slice(1).map((point, i) => (point.m - profile[i].m) / (point.km - profile[i].km));
  const tangent = profile.map((_, i) => {
    const before = slope[i - 1] ?? slope[0];
    const after = slope[i] ?? slope[slope.length - 1];
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  return Array.from({ length: STEPS + 1 }, (_, step) => {
    const km = (step / STEPS) * distanceKm;
    const i = Math.max(0, profile.findIndex((point, k) => k > 0 && km <= point.km + 1e-6) - 1);
    const [a, b] = [profile[i], profile[i + 1]];
    const width = b.km - a.km;
    const t = Math.min(1, Math.max(0, (km - a.km) / width));
    const rise = t * t * (3 - 2 * t);
    const m =
      a.m + (b.m - a.m) * rise + width * (t * (1 - t) * (1 - t) * tangent[i] - t * t * (1 - t) * tangent[i + 1]);
    return { km, m };
  });
}

/**
 * The walk seen from the side. Every profile uses the same height scale
 * (`--px-per-m` in the stylesheet) and a contour every 100 m, so they compare.
 */
export function Profile({ trail, leg, names }: Props) {
  const line = heights(trail);
  const all = trail.profile.map((point) => point.m);
  const base = Math.floor(Math.min(...all) / CONTOUR) * CONTOUR - 40;
  const top = Math.max(...all);
  const range = top - base;
  const x = (km: number) => (km / trail.distanceKm) * 1000;
  const y = (m: number) => top - m;
  const path = (points: typeof line) => points.map(({ km, m }, i) => `${i ? "L" : "M"}${x(km).toFixed(1)} ${y(m).toFixed(1)}`).join("");
  const land = `${path(line)}L1000 ${range}L0 ${range}Z`;
  const lit = leg ? line.filter(({ km }) => km >= leg[0] - 0.02 && km <= leg[1] + trail.distanceKm / STEPS) : line;
  const contours = [];
  for (let m = base + 40; m < top; m += CONTOUR) if (m > base) contours.push(m);
  const id = `land-${trail.slug}${leg ? `-${leg[0]}` : ""}`;

  // Names stand in up to three rows in the sky. A point close to the last one takes the row below.
  const marks: { point: ProfilePoint; share: number; row: number }[] = [];
  for (const point of trail.profile) {
    if (leg || !point.name || (names === "high" && point.m !== top)) continue;
    const share = (point.km / trail.distanceKm) * 100;
    const last = marks.at(-1);
    marks.push({ point, share, row: last && share - last.share < 12 ? last.row + 1 : 0 });
  }

  return (
    <div
      className="profile"
      data-size={leg ? "leg" : names}
      style={{ "--range": range } as React.CSSProperties}
      role="img"
      aria-label={
        leg
          ? `Kilometres ${leg[0]} to ${leg[1]} of the profile`
          : `${trail.name} elevation profile: ${distanceLabel(trail.distanceKm)}, ${elevationLabel(trail.gainM)} climb, high point ${elevationLabel(trail.highPointM)}.`
      }
    >
      <svg viewBox={`0 0 1000 ${range}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <clipPath id={id}>
            <path d={land} />
          </clipPath>
        </defs>
        <path className="land" d={land} />
        {leg ? (
          <path className="lit" d={`${path(lit)}L${x(lit[lit.length - 1].km)} ${range}L${x(lit[0].km)} ${range}Z`} />
        ) : (
          <g clipPath={`url(#${id})`}>
            {contours.map((m) => (
              <path key={m} className={m % 500 === 0 ? "contour index" : "contour"} d={`M0 ${y(m)}H1000`} />
            ))}
          </g>
        )}
        <path className="ridge" d={path(line)} />
      </svg>
      {marks.map(({ point, share, row }) => {
        const side = share < 12 ? "start" : share > 88 ? "end" : "middle";
        return (
          <span
            key={`${point.name}-${point.km}`}
            className="mark"
            data-side={side}
            data-high={point.m === top || undefined}
            style={{ left: `${share}%`, top: `${((top - point.m) / range) * 100}%`, "--drop": top - point.m, "--row": row } as React.CSSProperties}
          >
            <span>
              {names === "all" ? point.name : `High ${elevationLabel(point.m)}`}
              {names === "all" ? <small>{metres(point.m)}</small> : null}
            </span>
          </span>
        );
      })}
    </div>
  );
}

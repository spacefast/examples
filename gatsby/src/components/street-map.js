import * as React from "react";

// A drawn map, not a survey. Everything sits on one street grid, which is
// turned a few degrees, so the route can only follow streets and the bridge.
const WIDTH = 1440;
const HEIGHT = 860;
const TURN = 12;
const STREET = 16;
const COAST = 500;
const STREETS_X = [500, 600, 690, 840, 960, 1100, 1230, 1370, 1500, 1640, 1790];
const STREETS_Y = [-300, -190, -90, 10, 120, 215, 330, 430, 545, 640, 750, 860, 960, 1080];
const CANAL = STREETS_Y.indexOf(430);
const GREEN = [700, 640];

const ROUTE = [[690, 120], [690, 330], [840, 330], [840, 430], [960, 430], [960, 640], [1100, 640]];
const STOPS = [[690, 120], [840, 430], [1100, 640]];

function toMap([x, y]) {
  const angle = (TURN * Math.PI) / 180;
  const [dx, dy] = [x - WIDTH / 2, y - HEIGHT / 2];
  return [
    WIDTH / 2 + dx * Math.cos(angle) - dy * Math.sin(angle),
    HEIGHT / 2 + dx * Math.sin(angle) + dy * Math.cos(angle),
  ];
}

// Where each stop sits on the map, for placing its text beside the pin.
export const stopPositions = STOPS.map(toMap).map(([x, y]) => ({
  "--x": `${((x / WIDTH) * 100).toFixed(2)}%`,
  "--y": `${((y / HEIGHT) * 100).toFixed(2)}%`,
}));

const blocks = STREETS_Y.slice(0, -1).flatMap((y, row) =>
  row === CANAL
    ? []
    : STREETS_X.slice(0, -1).map((x, column) => ({
        key: `${x} ${y}`,
        x: x + STREET / 2,
        y: y + STREET / 2,
        width: STREETS_X[column + 1] - x - STREET,
        height: STREETS_Y[row + 1] - y - STREET,
        green: GREEN[0] >= x && GREEN[0] < STREETS_X[column + 1] && GREEN[1] === y,
      })),
);
const canal = { y: 430 + STREET / 2, height: 545 - 430 - STREET };

export function StreetMap({ route = true }) {
  return (
    <svg className="map" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g transform={`rotate(${TURN} ${WIDTH / 2} ${HEIGHT / 2})`}>
        <rect className="streets" x={COAST - 8} y="-400" width="1500" height="1700" />
        {[-60, 150, 262, 660, 800].map((y, i) => (
          <rect key={y} className="streets" x={COAST - 50 - (i % 2) * 26} y={y} width="90" height="20" />
        ))}
        {blocks.map(({ key, green, ...block }) => (
          <rect key={key} className={green ? "green" : "block"} {...block} />
        ))}
        <rect className="canal" x={COAST - 20} width="1500" {...canal} />
        <rect className="streets" x={960 - 13} y="425" width="26" height="125" />
        <rect className="streets" x={1370 - 13} y="425" width="26" height="125" />
        {[0, 1, 2, 3].map((step) => (
          <rect key={step} className="step" x={800 + step * 7} y={438 + step * 9} width={80 - step * 14} height="5" />
        ))}
        {route && (
          <path className="route" pathLength="1" d={`M${ROUTE.map((point) => point.join(" ")).join("L")}`} />
        )}
      </g>
      {route && STOPS.map(toMap).map(([x, y], index) => (
        <g key={x} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
          <g className="pin">
            <circle r="21" />
            <text textAnchor="middle" dy="0.36em">{index + 1}</text>
          </g>
        </g>
      ))}
    </svg>
  );
}

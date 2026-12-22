// Each dish seen from above, drawn from the things that go into it.
// Positions come from a seeded generator, so a dish looks the same on every load.
import React from "react";

function random(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

// Points inside a circle that keep their distance from one another.
function scatter(next, count, radius, gap, cx = 200, cy = 200) {
  const points = [];
  for (let tries = 0; points.length < count && tries < count * 60; tries += 1) {
    const angle = next() * Math.PI * 2;
    const reach = Math.sqrt(next()) * radius;
    const x = cx + Math.cos(angle) * reach;
    const y = cy + Math.sin(angle) * reach;
    if (points.every((p) => Math.hypot(p.x - x, p.y - y) > gap)) {
      points.push({ x, y, turn: next() * 360, size: 0.85 + next() * 0.35 });
    }
  }
  return points;
}

const place = (points, draw) =>
  points.map((p, i) => (
    <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.turn.toFixed(0)}) scale(${p.size.toFixed(2)})`}>
      {draw(i)}
    </g>
  ));

const leaf = (fill, vein) => (
  <>
    <path d="M-15 0C-8-10 6-10 16 0 6 10-8 10-15 0z" fill={fill} />
    <path d="M-15 0H12" stroke={vein} strokeWidth="1.3" />
  </>
);
const basil = () => leaf("#3f7a35", "#a4c98a");
const tomato = () => (
  <>
    <circle r="16" fill="#c9301f" />
    <path d="M-9-7A12 12 0 0 1 2-12" stroke="#f7a48c" strokeWidth="3.5" fill="none" strokeLinecap="round" />
  </>
);
const burstTomato = () => (
  <>
    <path d="M-17-3C-13-17 8-19 16-6 21 8 8 18-5 15-16 13-20 6-17-3z" fill="#d8452c" />
    <path d="M-8 0C-2-7 8-5 9 1 4 8-6 7-8 0z" fill="#f08a5d" />
  </>
);
const bean = () => (
  <>
    <path d="M-12-3C-9-10 9-10 12-3 14 6 7 8 0 5-7 8-14 6-12-3z" fill="#f3e6c6" stroke="#d4bd8a" strokeWidth="1.2" />
  </>
);
const garlic = () => <path d="M-6 0C-5-6 5-6 6 0 3 4-3 4-6 0z" fill="#fff6dc" stroke="#d9b36a" strokeWidth="1.2" />;
const orzo = () => <ellipse rx="8" ry="2.9" fill="#f6e3ab" stroke="#d6b566" strokeWidth="0.8" />;
const chickpea = () => (
  <>
    <circle r="9" fill="#dfb365" />
    <path d="M-3-5q4 3 3 7" stroke="#a8752b" strokeWidth="1.4" fill="none" />
  </>
);
const onion = () => (
  <>
    <path d="M-20 8A21 21 0 0 1 20 8z" fill="#f3e4ee" stroke="#8c3a6c" strokeWidth="3" />
    <path d="M-11 7a11 11 0 0 1 22 0M-4 7a4 4 0 0 1 8 0" stroke="#b87a9f" strokeWidth="1.8" fill="none" />
  </>
);
const sprig = (fill) => () => (
  <g fill={fill}>
    <path d="M-10 0H10" stroke={fill} strokeWidth="1.5" />
    <circle cx="10" r="4" /><circle cx="4" cy="-5" r="3.6" /><circle cx="4" cy="5" r="3.6" /><circle cx="-3" cy="-4" r="3" /><circle cx="-3" cy="4" r="3" />
  </g>
);
const citrus = (rind, flesh) => () => (
  <>
    <circle r="27" fill={rind} />
    <circle r="23.5" fill="#fff6dd" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <path key={a} transform={`rotate(${a})`} d="M3 1.2L19-6.5Q22 0 19 6.5z" fill={flesh} />
    ))}
  </>
);
const broccolini = () => (
  <>
    <path d="M-42 0C-20 4 0 2 20-3M-6 1Q6 9 18 12" stroke="#6f9a45" strokeWidth="7" fill="none" strokeLinecap="round" />
    <g fill="#2f5b2b"><circle cx="25" cy="-8" r="9" /><circle cx="35" cy="0" r="9" /><circle cx="24" cy="5" r="8" /><circle cx="24" cy="16" r="7" /></g>
    <g fill="#1c2f18"><circle cx="37" cy="-3" r="3.5" /><circle cx="27" cy="-11" r="3" /><circle cx="25" cy="18" r="2.6" /></g>
    <path d="M-26 1l7 1" stroke="#33421d" strokeWidth="4" />
  </>
);
const chicken = () => (
  <>
    <path d="M-40-6C-38-32 4-38 28-24 48-12 46 16 24 27 2 36-24 32-34 18-39 10-41 3-40-6z" fill="#a03c16" />
    <path d="M-28-6C-24-22 4-27 22-16 34-8 32 8 18 16 2 22-18 19-25 9z" fill="#c65a22" />
    <path d="M-14-10q12-8 24-3M4 9q9 0 14-7" stroke="#ef9d55" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    <path d="M-30 14q10 9 24 10" stroke="#5f1f0b" strokeWidth="4" fill="none" strokeLinecap="round" />
  </>
);
const cucumber = () => (
  <>
    <path d="M-20-7L14-13 22 4-6 15-21 8z" fill="#cfe3a4" />
    <path d="M-20-7L14-13" stroke="#2f6a33" strokeWidth="7" strokeLinecap="round" />
    <path d="M-10 4l4 1M0 1l4 1M9-1l4 1" stroke="#f7f8dc" strokeWidth="3" strokeLinecap="round" />
  </>
);
const feta = () => <path d="M-9-7L6-10 11 3-1 10-11 5z" fill="#fff" stroke="#d9d4c2" strokeWidth="1.4" />;
const walnut = () => (
  <>
    <path d="M-10-3C-9-11 8-11 10-2 9 8-8 9-10-3z" fill="#8d5a2c" />
    <path d="M-6-3q3 4 6 0t6 0" stroke="#d1a069" strokeWidth="1.8" fill="none" />
  </>
);
const dill = () => (
  <path d="M-15 0H14M-8 0l-5-7M-8 0l-5 7M-1 0l-6-8M-1 0l-6 8M6 0L0-7M6 0L0 7M12 0L7-6M12 0L7 6" stroke="#4c8a3c" strokeWidth="1.7" fill="none" strokeLinecap="round" />
);
const shrimp = () => (
  <>
    <path d="M15-13A19 19 0 1 0 14 15" stroke="#e9784f" strokeWidth="14" fill="none" strokeLinecap="round" />
    <path d="M12-14A17 17 0 1 0 11 14" stroke="#f9b795" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M16 15l12-6M16 15l12 5" stroke="#c74f2b" strokeWidth="5" strokeLinecap="round" />
  </>
);
const thyme = () => (
  <g fill="#577a45">
    <path d="M-17 0H17" stroke="#6a5a34" strokeWidth="1.4" />
    {[-13, -6, 1, 8, 15].map((x) => (
      <g key={x}><ellipse cx={x} cy="-3.4" rx="3.2" ry="2" /><ellipse cx={x + 2} cy="3.4" rx="3.2" ry="2" /></g>
    ))}
  </g>
);

/* Vessels */
const Skillet = ({ sauce, children }) => (
  <>
    <path d="M312 288l24-24 62 62-24 24z" fill="#4a4038" />
    <circle cx="200" cy="200" r="168" fill="#a5531f" />
    <circle cx="200" cy="200" r="161" fill="#cf7c43" />
    <circle cx="200" cy="200" r="148" fill="#8a4116" />
    <circle cx="200" cy="200" r="143" fill={sauce} />
    {children}
    <path d="M62 128A156 156 0 0 1 128 62" stroke="#f4c39c" strokeWidth="6" fill="none" strokeLinecap="round" />
  </>
);
const Bowl = ({ rim, fill, children }) => (
  <>
    <circle cx="200" cy="200" r="166" fill={rim} />
    <circle cx="200" cy="200" r="153" fill="#fff" />
    <circle cx="200" cy="200" r="141" fill={fill} />
    {children}
  </>
);

const DISHES = {
  skillet: () => {
    const next = random(11);
    return (
      <Skillet sauce="#b8371f">
        {place(scatter(next, 48, 126, 20), bean)}
        {place(scatter(next, 14, 122, 44), burstTomato)}
        {place(scatter(next, 9, 118, 46), tomato)}
        {place(scatter(next, 12, 124, 40), garlic)}
        {place(scatter(next, 11, 112, 48), basil)}
      </Skillet>
    );
  },
  orzoBroccolini: () => {
    const next = random(29);
    return (
      <Bowl rim="#6f7f45" fill="#efd58d">
        {place(scatter(next, 330, 137, 9), orzo)}
        {place(scatter(next, 7, 84, 52), broccolini)}
        {place(scatter(next, 2, 100, 110), citrus("#efc42f", "#f9dd62"))}
      </Bowl>
    );
  },
  sheetPan: () => {
    const next = random(8);
    const thighs = [[118, 122], [204, 112], [290, 128], [112, 212], [200, 204], [288, 218], [150, 296], [246, 300]];
    return (
      <>
        <rect x="22" y="36" width="356" height="328" rx="22" fill="#7d8083" />
        <rect x="34" y="48" width="332" height="304" rx="14" fill="#a9563a" />
        <rect x="40" y="54" width="320" height="292" rx="10" fill="#c7793f" />
        <svg x="40" y="54" width="320" height="292" viewBox="40 54 320 292">
          {place(scatter(next, 170, 205, 19), chickpea)}
          {place(scatter(next, 14, 180, 60), onion)}
          {thighs.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${i * 67})`}>{chicken()}</g>
          ))}
          {place(scatter(next, 26, 170, 34), sprig("#3f7a35"))}
        </svg>
      </>
    );
  },
  lentilSoup: () => {
    const next = random(3);
    return (
      <Bowl rim="#2f4a5c" fill="#e6a324">
        {place(scatter(next, 90, 132, 13), () => <ellipse rx="4" ry="3" fill="#d18413" />)}
        <path d="M112 214C124 142 214 116 262 156s28 118-34 122-92-46-60-80 74-10 66 18-40 18-42 2" stroke="#fff3d6" strokeWidth="13" fill="none" strokeLinecap="round" />
        {place(scatter(next, 26, 116, 22), () => <circle r="3.4" fill="#b32a12" />)}
        {place(scatter(next, 13, 84, 34), sprig("#3f7a35"))}
      </Bowl>
    );
  },
  cucumberSalad: () => {
    const next = random(21);
    return (
      <Bowl rim="#b8632f" fill="#e9efd0">
        {place(scatter(next, 54, 124, 27), cucumber)}
        {place(scatter(next, 24, 120, 36), feta)}
        {place(scatter(next, 14, 116, 46), walnut)}
        {place(scatter(next, 24, 120, 34), dill)}
      </Bowl>
    );
  },
  shrimpOrzo: () => {
    const next = random(17);
    return (
      <Skillet sauce="#e2b75d">
        {place(scatter(next, 330, 139, 9), orzo)}
        {place(scatter(next, 9, 118, 48), tomato)}
        {place(scatter(next, 12, 112, 54), shrimp)}
        {place(scatter(next, 22, 124, 32), sprig("#47803a"))}
      </Skillet>
    );
  },
  polentaCake: () => {
    const next = random(5);
    const ring = [0, 60, 120, 180, 240, 300].map((a) => ({ x: 200 + 78 * Math.cos((a * Math.PI) / 180), y: 200 + 78 * Math.sin((a * Math.PI) / 180), turn: a, size: 1.3 }));
    return (
      <>
        <circle cx="200" cy="200" r="172" fill="#dfe3df" />
        <circle cx="200" cy="200" r="163" fill="#fff" />
        <circle cx="200" cy="200" r="143" fill="#a9691f" />
        <circle cx="200" cy="200" r="137" fill="#e2a637" />
        {place(scatter(next, 170, 131, 12), () => <circle r="2" fill="#c07f1d" />)}
        {place([...ring, { x: 200, y: 200, turn: 10, size: 1.3 }], citrus("#dd7a17", "#f39b2d"))}
        <path d="M200 200L262 66a148 148 0 0 1 60 48z" fill="#fff" />
        <path d="M200 200L262 66M200 200L322 114" stroke="#a9691f" strokeWidth="6" />
      </>
    );
  },
  ricottaToast: () => {
    const next = random(13);
    const slice = (x, y, turn) => (
      <g transform={`translate(${x} ${y}) rotate(${turn})`}>
        <path d="M-64 74C-74 34-86-2-68-42-48-82 48-84 68-42 86-2 74 34 64 74 60 90-60 90-64 74z" fill="#7a4a1d" />
        <path d="M-56 70C-66 32-76 0-60-37-42-72 42-74 60-37 76 0 66 32 56 70 52 80-52 80-56 70z" fill="#dda45a" />
        <path d="M-46 56C-60 28-60-6-46-32-20-60 26-58 46-32 64-4 52 34 42 58 16 72-26 70-46 56z" fill="#fffdf6" stroke="#eadfc8" strokeWidth="2" />
        <path d="M-32 26q18-20 34 0t32-8M-30-10q20-20 36-2t28-8" stroke="#ece2cc" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M-36 44C-16 4-6 40 6 6S30-6 38-34" stroke="#d98e12" strokeWidth="6" fill="none" strokeLinecap="round" />
        {place(scatter(next, 4, 42, 34, 0, 0), thyme)}
        {place(scatter(next, 22, 52, 9, 0, 0), () => <circle r="1.7" fill="#33291f" />)}
      </g>
    );
    return (
      <>
        <rect x="16" y="52" width="368" height="296" rx="26" fill="#8c5b2f" />
        <path d="M16 120h368M16 196h368M16 272h368" stroke="#7b4d25" strokeWidth="3" />
        {slice(116, 196, -7)}
        {slice(284, 204, 6)}
      </>
    );
  },
  emptyPan: () => (
    <Skillet sauce="#d98c55">
      {[128, 104, 80, 56, 32].map((r) => <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="#c97a43" strokeWidth="3" />)}
      <path d="M92 158A116 116 0 0 1 158 92" stroke="#f6cfae" strokeWidth="12" fill="none" strokeLinecap="round" />
    </Skillet>
  ),
};

export default function Dish({ name, label, className = "dish" }) {
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  return (
    <svg className={className} viewBox="0 0 400 400" {...a11y}>
      {DISHES[name]()}
    </svg>
  );
}

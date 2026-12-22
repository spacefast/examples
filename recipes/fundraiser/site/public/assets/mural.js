// Draws the wall: 480 blocks at $50 each, the artist's sketch, and the finished paint
// showing through every pledged block. Exposes window.Mural.
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const COLS = 40, ROWS = 12, W = 45, H = 35;

  /* ---- the design ---- */
  // Nine neighbors. "x" is the middle of each portrait panel.
  const PEOPLE = [
    { x: 85, panel: "#1c5d8f", skin: "#8a5534", shade: "#6d3f24", hair: "#e9e4da", style: "bun", shirt: "#c8321f" },
    { x: 245, panel: "#c8321f", skin: "#e2ab7e", shade: "#c78958", hair: "#2a1c16", style: "cap", shirt: "#3f7d43" },
    { x: 405, panel: "#3f7d43", skin: "#5d3620", shade: "#442513", hair: "#1c1210", style: "afro", shirt: "#f0b429" },
    { x: 565, panel: "#f7e3b0", skin: "#c98d5e", shade: "#a96f42", hair: "#1f62ad", style: "scarf", shirt: "#1c5d8f" },
    { x: 1165, panel: "#c8321f", skin: "#f0c9a5", shade: "#d9a77c", hair: "#d8d5cf", style: "bald", shirt: "#1c5d8f" },
    { x: 1310, panel: "#1c5d8f", skin: "#7a4a2c", shade: "#5e351c", hair: "#231410", style: "braids", shirt: "#f7e3b0" },
    { x: 1455, panel: "#f7e3b0", skin: "#dfa679", shade: "#c08353", hair: "#7a2a18", style: "long", shirt: "#3f7d43" },
    { x: 1600, panel: "#3f7d43", skin: "#b67a4c", shade: "#955e35", hair: "#17120f", style: "quiff", shirt: "#c8321f" },
    { x: 1735, panel: "#c8321f", skin: "#6a3f26", shade: "#4f2b16", hair: "#1c1210", style: "locs", shirt: "#f0b429" },
  ];
  const HAIR = {
    bun: (c) => `<circle cx="0" cy="-62" r="19" fill="${c}"/><path fill="${c}" d="M-42 0C-46-52 46-52 42 0 32-24 14-32 0-32S-32-24-42 0z"/>`,
    cap: () => `<path fill="#f0b429" d="M-41-8C-44-62 44-62 41-8z"/><path fill="#a86f00" d="M-41-14H58c0 9-20 11-40 11h-59z"/>`,
    afro: (c) => `<path fill="${c}" d="M-40 14c-34-4-32-46-12-58 6-28 42-32 52-26 10-6 46-2 52 26 20 12 22 54-12 58C44-14 24-28 0-28S-44-14-40 14z"/>`,
    scarf: (c) => `<path fill="${c}" d="M-50 78C-66 20-52-58 0-58S66 20 50 78c-8-14-10-30-8-52C44-14 24-34 0-34S-44-14-42 26c2 22 0 38-8 52z"/>`,
    bald: (c) => `<path fill="${c}" d="M-41 6c2 26 16 46 41 46s39-20 41-46c-8 12-14 14-24 13-6-6-28-6-34 0-10 1-16-1-24-13z"/><path fill="${c}" d="M-41-8c-5 4-5 12-1 18l4-18zM41-8c5 4 5 12 1 18l-4-18z"/>`,
    braids: (c) => `<path fill="${c}" d="M-42 0C-46-56 46-56 42 0 34-26 8-30 0-38-8-30-34-26-42 0z"/><g fill="${c}"><circle cx="-46" cy="8" r="10"/><circle cx="-48" cy="26" r="10"/><circle cx="-47" cy="44" r="10"/><circle cx="-45" cy="61" r="9"/><circle cx="46" cy="8" r="10"/><circle cx="48" cy="26" r="10"/><circle cx="47" cy="44" r="10"/><circle cx="45" cy="61" r="9"/></g>`,
    long: (c) => `<path fill="${c}" d="M-38 74C-64 40-58-56 0-56S64 40 38 74C44 40 46 4 38-10 20-12 0-20-10-34-18-18-30-10-38-8c-8 14-6 48 0 82z"/>`,
    quiff: (c) => `<path fill="${c}" d="M-41 2C-54-34-34-60-6-56c18-16 56-6 50 26 0 12 0 22-3 32-2-16-6-24-14-28-22 6-44 2-54-6-8 8-12 18-14 34z"/>`,
    locs: (c) => `<path fill="${c}" d="M-40-4C-46-56 46-56 40-4 26-28-26-28-40-4z"/><g stroke="${c}" stroke-width="9" stroke-linecap="round" fill="none"><path d="M-40-12c-8 14-8 34-5 60M-46 0c-9 16-9 32-6 50M40-12c8 14 8 34 5 60M46 0c9 16 9 32 6 50M-22-40c4-10 40-10 44 0"/></g>`,
  };
  const portrait = (p) => `
    <path fill="${p.panel}" d="M${p.x - 66} 340V118a66 66 0 0 1 132 0v222z"/>
    <g transform="translate(${p.x} 150)">
      <path fill="${p.shirt}" d="M-62 190c0-70 10-104 40-112h44c30 8 40 42 40 112z"/>
      <path fill="${p.shade}" d="M-17 34h34v44c-8 12-26 12-34 0z"/>
      <ellipse cx="0" cy="4" rx="40" ry="48" fill="${p.skin}"/>
      <path fill="${p.shade}" d="M0-44c22 0 40 21 40 48S22 52 0 52c9-10 8-24 6-34 5-3 6-6 2-10L2-8C4-20 4-32 0-44z"/>
      ${HAIR[p.style](p.hair)}
      <g fill="#1d1a18"><ellipse cx="-16" cy="1" rx="4" ry="5"/><ellipse cx="17" cy="1" rx="4" ry="5"/></g>
      <path d="M-25-10q9-7 17-2M9-12q9-4 17 3" fill="none" stroke="#1d1a18" stroke-width="4" stroke-linecap="round"/>
      <path d="M-15 26q15 13 30 0" fill="none" stroke="#1d1a18" stroke-width="4" stroke-linecap="round"/>
      ${p.style === "bald" || p.style === "bun" ? '<g fill="none" stroke="#1d1a18" stroke-width="3.5"><circle cx="-17" cy="2" r="13"/><circle cx="17" cy="2" r="13"/><path d="M-4 1h8"/></g>' : ""}
    </g>`;

  const DOODLES = [
    (c) => `<path fill="${c}" d="M-18 20V-2l-9-16 8-3 9 12-3-22h9l3 20 5-20h8l-3 24 11-9 5 7-14 14c0 12-6 18-15 18s-14-3-14-13z"/>`,
    (c) => `<path fill="${c}" d="M-30 2c12-20 34-20 46-4l14-12v30L16 6C4 22-18 22-30 2z"/><circle cx="-16" cy="-1" r="3.5" fill="#fff"/>`,
    (c) => `<path fill="${c}" d="M-22 26V-4L0-26 22-4v30z"/><path fill="#fff" d="M-6 26V8H7v18z"/>`,
    (c) => `<g fill="${c}"><circle cy="-22" r="9"/><circle cx="13" cy="-13" r="9"/><circle cx="8" cy="2" r="9"/><circle cx="-8" cy="2" r="9"/><circle cx="-13" cy="-13" r="9"/></g><circle cy="-10" r="7" fill="#f7e3b0"/><path d="M0 8v22" stroke="#3f7d43" stroke-width="5"/>`,
    (c) => `<path fill="${c}" d="M0-28l8 18 20 1-15 13 5 20L0 13l-18 11 5-20-15-13 20-1z"/>`,
    (c) => `<path fill="${c}" d="M-32 16v-20l9-12h34l12 12h10v20z"/><g fill="#1d1a18"><circle cx="-17" cy="17" r="8"/><circle cx="16" cy="17" r="8"/></g><path fill="#fff" d="M-21-1l5-9h10v9zM0-1v-9h9l8 9z"/>`,
  ];
  const DOODLE_COLORS = ["#c8321f", "#1c5d8f", "#f0b429", "#3f7d43", "#8f2f6b"];
  const doodles = Array.from({ length: 25 }, (_, i) =>
    `<g transform="translate(${38 + i * 72} ${i % 2 ? 372 : 384}) rotate(${((i * 37) % 24) - 12})">${DOODLES[(i * 5) % 6](DOODLE_COLORS[(i * 3) % 5])}</g>`).join("");

  const rays = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2, b = a + Math.PI / 24;
    return `M865 210L${(865 + Math.cos(a) * 1100).toFixed()} ${(210 + Math.sin(a) * 1100).toFixed()}L${(865 + Math.cos(b) * 1100).toFixed()} ${(210 + Math.sin(b) * 1100).toFixed()}z`;
  }).join("");

  const ART = `
    <rect width="1800" height="420" fill="#f0b429"/>
    <path fill="#f6cc5c" d="${rays}"/>
    <circle cx="865" cy="210" r="196" fill="#e2701f"/>
    <circle cx="865" cy="210" r="168" fill="#f7e3b0"/>
    ${PEOPLE.map(portrait).join("")}
    <path fill="#0f3f66" d="M0 262c90-46 170-38 260-8s170 46 280 12 190-44 300-10 190 44 300 6 190-34 290 0 200 36 370-10v120H0z"/>
    <path fill="#1c5d8f" d="M0 292c100-36 180-26 270 0s180 34 280 6 190-34 300-4 200 32 300 2 190-28 290 0 210 28 360-8v90H0z"/>
    <path fill="#6fb3d2" d="M0 318c90-24 170-18 270 0s190 22 290 4 190-22 290-2 210 20 300 2 200-18 290 0 220 18 360-4v30H0z"/>
    <g><rect x="668" y="104" width="394" height="122" fill="#c8321f"/><rect x="680" y="116" width="370" height="98" fill="none" stroke="#f7e3b0" stroke-width="5"/>
      <text x="865" y="163" text-anchor="middle" font-family="Gabarito, sans-serif" font-weight="800" font-size="50" fill="#f7e3b0" textLength="300">DELGADO</text>
      <text x="865" y="200" text-anchor="middle" font-family="Gabarito, sans-serif" font-weight="700" font-size="30" fill="#f7e3b0" textLength="300">HARDWARE</text></g>
    <rect y="340" width="1800" height="80" fill="#fff"/><path d="M0 341h1800" stroke="#c8321f" stroke-width="7"/>
    ${doodles}`;

  /* ---- blocks ---- */
  // The crew works left to right, so the painted edge is a little ragged.
  const blocks = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const shift = row % 2 ? -W / 2 : 0;
      const x = Math.max(0, col * W + shift);
      const end = col === COLS - 1 ? COLS * W : (col + 1) * W + shift;
      const noise = Math.abs(Math.sin(row * 12.9898 + col * 78.233) * 43758.5453) % 1;
      blocks.push({ x, y: row * H, width: end - x, order: col + noise * 3.4 + (row < 2 ? 0.8 : 0) });
    }
  }
  blocks.sort((a, b) => a.order - b.order);
  const shape = (list) => list.map((b) => `M${b.x} ${b.y}h${b.width}v${H}h${-b.width}z`).join("");

  function mount(host) {
    const mortar = shape(blocks);
    host.innerHTML = `
      <svg viewBox="0 -56 1800 476" role="img" preserveAspectRatio="xMidYMax slice">
        <defs><clipPath id="paint"><path/></clipPath><clipPath id="face"><rect width="1800" height="420"/></clipPath></defs>
        <rect y="-56" width="1800" height="56" fill="#d9d4c9"/><rect y="-10" width="1800" height="10" fill="#a59e90"/>
        <rect width="1800" height="420" fill="#fbfaf7"/>
        <g class="sketch" clip-path="url(#face)" aria-hidden="true">${ART}</g>
        <g class="painted" clip-path="url(#paint)" aria-hidden="true">${ART}</g>
        <path class="mortar" d="${mortar}"/>
        <path class="lit" d=""/>
        <g class="lift" aria-hidden="true">
          <path fill="none" d="M-52 396L52 250M52 396L-52 250M-52 250L52 176M52 250L-52 176" stroke="#2b2f33" stroke-width="6"/>
          <rect x="-66" y="396" width="132" height="16" rx="3" fill="#f0b429" stroke="#2b2f33" stroke-width="4"/><circle cx="-44" cy="413" r="8" fill="#2b2f33"/><circle cx="44" cy="413" r="8" fill="#2b2f33"/>
          <path fill="#1c5d8f" d="M-26 170c-2-44 4-66 20-70 18 2 24 26 22 70z"/><path d="M8 116l34-26" stroke="#1c5d8f" stroke-width="14" stroke-linecap="round"/><path d="M42 90l18-20" stroke="#2b2f33" stroke-width="5"/><rect x="52" y="52" width="26" height="14" rx="4" fill="#c8321f" transform="rotate(42 65 59)"/>
          <circle cx="-5" cy="84" r="15" fill="#8a5534"/><path fill="#f7e3b0" d="M-22 82c0-24 34-24 34 0z"/>
          <path d="M-60 176h120M-60 142h120M-60 142v34M60 142v34M0 142v34" stroke="#2b2f33" stroke-width="6" fill="none"/>
        </g>
      </svg>`;
    const svg = host.firstElementChild;
    const paint = svg.querySelector("#paint path");
    const lit = svg.querySelector(".lit");
    const lift = svg.querySelector(".lift");
    const edge = (count) => Math.min(1722, Math.max(70, (count / blocks.length) * 1800 + 26));
    return {
      svg,
      blocks: blocks.length,
      paint(count) {
        paint.setAttribute("d", shape(blocks.slice(0, count)));
        lift.setAttribute("transform", `translate(${edge(count).toFixed(1)} 0)`);
        lift.style.display = count >= blocks.length ? "none" : "";
        return edge(count) / 1800;
      },
      light(from, to) { lit.setAttribute("d", from < to ? shape(blocks.slice(from, to)) : ""); return blocks[from]?.x / 1800; },
      at(event) {
        const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
        return blocks.findIndex((b) => point.x >= b.x && point.x < b.x + b.width && point.y >= b.y && point.y < b.y + H);
      },
    };
  }
  window.Mural = { mount };
})();

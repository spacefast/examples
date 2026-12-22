// Geometry of the ribbon: straight rows joined by half circles, wound down the page.
// `s` is the distance along its middle, `o` the distance to the side of the middle.
export function wind({ width, days, strands }) {
  const strand = strands === 1 ? 24 : Math.min(10, Math.max(4, 44 / strands));
  const thick = strand * Math.max(1, strands);
  const pitch = thick + 26; // one row to the next, with room for month names
  const r = pitch / 2;
  const side = r + thick / 2 + 3;
  const left = side;
  const right = width - side;
  const straight = right - left;
  const row = straight + Math.PI * r;
  const day = Math.min(15, Math.max(11, width / 78));
  const top = thick / 2 + 20;

  function at(s, o) {
    const k = Math.max(0, Math.floor(s / row));
    const u = s - k * row;
    const y = top + k * pitch;
    const out = k % 2 ? -o : o; // the ribbon lies flat, so its outer edge swaps at each turn
    const dir = k % 2 ? -1 : 1;
    const start = dir > 0 ? left : right;
    if (u <= straight) return [start + dir * u, y - out];
    const a = (u - straight) / r - Math.PI / 2;
    return [start + dir * (straight + (r + out) * Math.cos(a)), y + r + (r + out) * Math.sin(a)];
  }

  function line(from, to, o) {
    const steps = Math.max(1, Math.ceil((to - from) / 4));
    let d = "";
    for (let i = 0; i <= steps; i += 1) {
      const [x, y] = at(from + ((to - from) * i) / steps, o);
      d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return d;
  }

  // Where to write a month's name: above the row, moved off the turn if needed.
  function label(s) {
    const k = Math.floor(s / row);
    const u = Math.min(s - k * row, straight);
    const x = k % 2 ? right - u : left + u;
    return [Math.min(Math.max(x, 0), width - 30), top + k * pitch - thick / 2 - 7];
  }

  const rows = Math.ceil((days * day) / row);
  return {
    day,
    strand,
    thick,
    line,
    label,
    middle: (i) => at((i + 0.5) * day, 0),
    offset: (i) => thick / 2 - strand * (i + 0.5),
    height: top + (rows - 1) * pitch + thick / 2 + 8,
  };
}

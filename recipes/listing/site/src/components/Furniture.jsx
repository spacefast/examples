// Light line drawings that make each room recognisable on the plan.
const stairs = (x, y, n = 7, w = 8, h = 24) =>
  Array.from({ length: n + 1 }, (_, i) => `M${x + i * w} ${y}v${h}`).join("") + `M${x} ${y}h${n * w}M${x} ${y + h}h${n * w}`;
const bed = (x, y, w = 44, h = 38) =>
  `M${x} ${y}h${w}v${h}h-${w}zM${x + 4} ${y + 4}h${w / 2 - 6}v9h-${w / 2 - 6}zM${x + w / 2 + 2} ${y + 4}h${w / 2 - 6}v9h-${w / 2 - 6}zM${x} ${y + 18}h${w}`;

const DRAWINGS = {
  main: [
    "M18 76h48v20H18z", // desk
    stairs(134, 74, 7, 8, 22),
    "M212 18h14v10h-14zM252 18a7 8 0 1 0 14 0", // powder
    "M286 18h96v12h-96zM370 30v62h12V30z", // pantry shelves
    "M20 114h16v68H20zM36 114h56v14H36zM56 178h34v18H56z", // sofa and table
    "M204 180h48v14h-48zM208 176h8m12 0h8m12 0h8M208 198h8m12 0h8m12 0h8", // dining
    "M286 184h68v14h-68zM374 112h10v86h-10z", // island and counter
    "M22 224h34v12H22zM22 246h34v12H22zM22 268h34v12H22z", // loungers
  ],
  upper: [
    bed(18, 66, 42, 32), bed(144, 66, 42, 32), bed(340, 66, 42, 32),
    stairs(30, 110),
    bed(18, 186, 40, 60),
    "M196 148h186v8H196zM196 190h100v8H196zM332 190h50v8h-50z", // hanging rails
    "M200 270h26v20h-26zM238 276a7 7 0 1 0 14 0a7 7 0 1 0 -14 0",
    "M320 266h54a11 11 0 0 1 0 24h-54a11 11 0 0 1 0-24zM270 214v24h12v-24z", // tub and basin
  ],
  lower: [
    "M18 18h96v12H18zM18 42v90h12V42zM26 18v12m8-12v12m8-12v12m8-12v12m8-12v12m8-12v12m8-12v12m8-12v12m8-12v12",
    "M330 34h52v18h-52zM366 52v52h16V52zM308 64h42v20h-42z", // sofa
    stairs(136, 18),
    "M20 250h40v40H20zM70 262h52v18H70zM132 262h52v18h-52z", // sauna and mats
    bed(320, 234, 62, 56),
  ],
};

export default function Furniture({ level }) {
  return (
    <>
      {level === "main" && (
        <g className="pool">
          <path d="M96 254h284v36H96z" />
        </g>
      )}
      <path className="furniture" d={DRAWINGS[level].join("")} />
    </>
  );
}

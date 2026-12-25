// The platformer's level pieces, and the seeded builder that joins them.
// `#` ground, `-` jump-through ledge, `o` coin, `^` spikes, `s` spring,
// `e` a slime that walks, `F` the finish. Every piece starts and ends on
// ground two tiles high, so any order works.
import { rng, TileMap } from "../kit/arcade.ts";

const START = [
  "              ",
  "              ",
  "              ",
  "              ",
  "              ",
  "              ",
  "        o o o ",
  "              ",
  "##############",
  "##############",
];

const FINISH = [
  "              ",
  "              ",
  "              ",
  "              ",
  "              ",
  "        o     ",
  "       ooo    ",
  "         F    ",
  "##############",
  "##############",
];

/** Easy first. The builder moves down the list as the level goes on. */
export const PIECES = [
  [
    "            ",
    "            ",
    "            ",
    "            ",
    "     oo     ",
    "    o  o    ",
    "            ",
    "            ",
    "####    ####",
    "####    ####",
  ],
  [
    "              ",
    "              ",
    "              ",
    "      ooo     ",
    "      ---     ",
    "              ",
    "   --     --  ",
    "       e      ",
    "##############",
    "##############",
  ],
  [
    "              ",
    "              ",
    "              ",
    "              ",
    "        o     ",
    "       ###    ",
    "    o  ###    ",
    "   ### ###    ",
    "##############",
    "##############",
  ],
  [
    "              ",
    "              ",
    "              ",
    "     o   o    ",
    "    --- ---   ",
    "              ",
    "  --       -- ",
    "              ",
    "###   ##   ###",
    "###^^^##^^^###",
  ],
  [
    "              ",
    "     ooo      ",
    "     ---      ",
    "              ",
    "              ",
    "         o    ",
    "        ---   ",
    "  s           ",
    "##### ########",
    "#####^########",
  ],
  [
    "                ",
    "                ",
    "                ",
    "                ",
    "      o  o      ",
    "     --  --     ",
    "                ",
    "     e    e     ",
    "################",
    "################",
  ],
  [
    "                ",
    "                ",
    "       oo       ",
    "      ####      ",
    "                ",
    "   --      --   ",
    "                ",
    "                ",
    "###    ##    ###",
    "###    ##    ###",
  ],
  [
    "                ",
    "        o       ",
    "       ---      ",
    "                ",
    "   o ##         ",
    "     ##    ooo  ",
    "  -- ##    ---  ",
    "     ##  e      ",
    "################",
    "################",
  ],
  [
    "                ",
    "                ",
    "     o    o     ",
    "    --    --    ",
    "                ",
    "                ",
    "  --   s    --  ",
    "      ###       ",
    "##    ###     ##",
    "##    ###     ##",
  ],
];

/** The same seed always gives the same level, so a challenged friend plays yours. */
export function buildLevel(seed: number, length = 9) {
  const random = rng(seed);
  const parts = [START];
  let last = -1;
  for (let n = 0; n < length; n += 1) {
    const hardest = Math.min(PIECES.length - 1, 2 + Math.floor((n / length) * PIECES.length));
    const easiest = Math.max(0, hardest - 5);
    let next = random.int(easiest, hardest);
    if (next === last) next = next === easiest ? next + 1 : next - 1;
    last = next;
    parts.push(PIECES[next]);
  }
  parts.push(FINISH);
  return new TileMap(START.map((_, row) => parts.map((part) => part[row]).join("")));
}

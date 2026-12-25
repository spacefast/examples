// The rules games share, with no drawing in them: seeded chance, tile maps, a
// platformer body that feels right, camera follow, pools. Runs in a test too.

/** The same seed gives the same level on every machine. Never use Math.random for a level. */
export function rng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (from: number, to: number) => from + next() * (to - from),
    int: (from: number, to: number) => Math.floor(from + next() * (to - from + 1)),
    chance: (share: number) => next() < share,
    pick: <T>(list: readonly T[]) => list[Math.floor(next() * list.length)],
    shuffle<T>(list: readonly T[]) {
      const out = [...list];
      for (let i = out.length - 1; i > 0; i -= 1) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
  };
}

export type Random = ReturnType<typeof rng>;

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

/** Move toward a target smoothly, the same at every frame rate. `rate` 4 drifts, 12 snaps. */
export const damp = (from: number, to: number, rate: number, seconds: number) =>
  lerp(to, from, Math.exp(-rate * seconds));

/** Turn toward an angle the short way round. */
export function dampAngle(from: number, to: number, rate: number, seconds: number) {
  const turn = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + turn * (1 - Math.exp(-rate * seconds));
}

/**
 * Difficulty over time: quick at first, then flattening, with a breather in
 * every wave. Returns 0 to 1. `minutes` is how long until it is nearly full.
 */
export function pressure(seconds: number, minutes = 2, wave = 24) {
  const climb = 1 - Math.exp((-3 * seconds) / (minutes * 60));
  return clamp(climb * (0.82 + 0.18 * Math.sin((seconds / wave) * Math.PI * 2 - Math.PI / 2)), 0, 1);
}

/** Reuse objects instead of making new ones: no garbage, no stutter. */
export class Pool<T> {
  #free: T[] = [];
  readonly live = new Set<T>();
  readonly make: () => T;
  constructor(make: () => T) {
    this.make = make;
  }
  take(): T {
    const item = this.#free.pop() ?? this.make();
    this.live.add(item);
    return item;
  }
  give(item: T) {
    if (this.live.delete(item)) this.#free.push(item);
  }
}

/**
 * A level drawn in text, one character per tile, the last line at the bottom.
 * `#` is solid and `-` is a platform you can jump up through. Everything else
 * is yours to place with `each`.
 */
export class TileMap {
  readonly width: number;
  readonly height: number;
  #rows: string[];
  constructor(rows: string[]) {
    this.#rows = [...rows].reverse();
    this.height = rows.length;
    this.width = Math.max(...rows.map((row) => row.length));
  }
  /** The character at a tile. Left and right of the map are walls, below it is open. */
  at(x: number, y: number) {
    if (x < 0 || x >= this.width) return "#";
    return this.#rows[y]?.[x] ?? " ";
  }
  solid(x: number, y: number) {
    return this.at(x, y) === "#";
  }
  each(run: (tile: string, x: number, y: number) => void) {
    for (let y = 0; y < this.height; y += 1) {
      for (let x = 0; x < this.width; x += 1) if (this.at(x, y) !== " ") run(this.at(x, y), x, y);
    }
  }
}

export type RunnerFeel = {
  /** Tiles per second. */
  run: number;
  /** Seconds to full speed on the ground. Under 0.1 is crisp, 0.3 is heavy. */
  speedUp: number;
  stop: number;
  /** Share of ground control while in the air. */
  air: number;
  /** Jump height in tiles, and seconds to the top. Gravity follows from both. */
  jump: number;
  rise: number;
  /** Falling is heavier than rising. That one number removes floatiness. */
  fall: number;
  topFall: number;
  /** Seconds after leaving an edge in which a jump still works. */
  coyote: number;
  /** Seconds before landing in which a jump press is remembered. */
  buffer: number;
  /** Extra jumps in the air. */
  extraJumps: number;
  wallJump: boolean;
};

export const crisp: RunnerFeel = {
  run: 8.5, speedUp: 0.09, stop: 0.07, air: 0.7, jump: 3.4, rise: 0.36, fall: 1.7, topFall: 20,
  coyote: 0.1, buffer: 0.12, extraJumps: 0, wallJump: false,
};

/** What `input` gives, and what a test can fake. */
export type RunnerControls = {
  move: { x: number; y: number };
  held(action: string): boolean;
  released(action: string): boolean;
  buffered(action: string, seconds?: number): boolean;
};

export type RunnerEvents = { jumped: boolean; landed: number; bumped: boolean };

/** A platformer hero: x and y are the middle of the feet, in tiles. */
export class Runner {
  x: number;
  y: number;
  readonly feel: RunnerFeel;
  readonly width: number;
  readonly height: number;
  vx = 0;
  vy = 0;
  grounded = false;
  facing: 1 | -1 = 1;
  /** -1 or 1 while sliding down a wall. */
  wall = 0;
  #coyote = 0;
  #extra = 0;
  #rising = false;

  constructor(x: number, y: number, feel: RunnerFeel = crisp, width = 0.7, height = 0.95) {
    this.x = x;
    this.y = y;
    this.feel = feel;
    this.width = width;
    this.height = height;
  }

  step(seconds: number, controls: RunnerControls, map: TileMap): RunnerEvents {
    const { feel } = this;
    const events: RunnerEvents = { jumped: false, landed: 0, bumped: false };
    const want = controls.move.x * feel.run;
    if (Math.abs(controls.move.x) > 0.2) this.facing = controls.move.x > 0 ? 1 : -1;
    const turning = Math.abs(want) > 0.1 && Math.sign(want) === Math.sign(this.vx || want);
    const change = ((feel.run / (turning ? feel.speedUp : feel.stop)) * (this.grounded ? 1 : feel.air)) * seconds;
    this.vx += clamp(want - this.vx, -change, change);

    // Jump height and time to the top give gravity and speed, so you tune what players see.
    const gravity = (2 * feel.jump) / feel.rise ** 2;
    const speed = gravity * feel.rise;
    this.#coyote = this.grounded ? feel.coyote : this.#coyote - seconds;
    if (this.grounded) this.#extra = feel.extraJumps;
    const canJump = this.#coyote > 0 || (feel.wallJump && this.wall !== 0) || this.#extra > 0;
    if (canJump && controls.buffered("jump", feel.buffer)) {
      if (this.#coyote <= 0 && feel.wallJump && this.wall !== 0) {
        this.vx = -this.wall * feel.run * 1.1;
        this.facing = this.wall > 0 ? -1 : 1;
      } else if (this.#coyote <= 0) this.#extra -= 1;
      this.vy = speed;
      this.#coyote = 0;
      this.grounded = false;
      this.#rising = true;
      events.jumped = true;
    }
    // Letting go early makes a small hop.
    if (this.#rising && !controls.held("jump") && this.vy > 0) {
      this.vy *= 0.45;
      this.#rising = false;
    }
    if (this.vy <= 0) this.#rising = false;
    // A short hang at the top gives time to aim the landing.
    const hang = !this.grounded && Math.abs(this.vy) < 1.6 && controls.held("jump") ? 0.55 : 1;
    this.vy -= gravity * (this.vy < 0 ? feel.fall : 1) * hang * seconds;
    this.vy = Math.max(this.vy, this.wall !== 0 && feel.wallJump && this.vy < 0 ? -3 : -feel.topFall);

    this.#slide(seconds, map);
    const before = this.vy;
    const was = this.grounded;
    events.bumped = this.#fall(seconds, map);
    if (this.grounded && !was) events.landed = -before;
    return events;
  }

  #hits(x: number, y: number, map: TileMap) {
    const left = Math.floor(x - this.width / 2 + 0.001);
    const right = Math.floor(x + this.width / 2 - 0.001);
    const low = Math.floor(y + 0.001);
    const high = Math.floor(y + this.height - 0.001);
    for (let ty = low; ty <= high; ty += 1) {
      for (let tx = left; tx <= right; tx += 1) if (map.solid(tx, ty)) return true;
    }
    return false;
  }

  #slide(seconds: number, map: TileMap) {
    const x = this.x + this.vx * seconds;
    this.wall = 0;
    if (!this.#hits(x, this.y, map)) {
      this.x = x;
      return;
    }
    const way = Math.sign(this.vx);
    this.x =
      way > 0
        ? Math.floor(x + this.width / 2 - 0.001) - this.width / 2
        : Math.floor(x - this.width / 2 + 0.001) + 1 + this.width / 2;
    if (!this.grounded) this.wall = way;
    this.vx = 0;
  }

  #fall(seconds: number, map: TileMap) {
    const from = this.y;
    let y = this.y + this.vy * seconds;
    this.grounded = false;
    if (this.vy <= 0) {
      const row = Math.floor(y + 0.001);
      const left = Math.floor(this.x - this.width / 2 + 0.001);
      const right = Math.floor(this.x + this.width / 2 - 0.001);
      let floor = this.#hits(this.x, y, map);
      for (let tx = left; tx <= right; tx += 1) {
        // One-way: only when the feet were above its top.
        if (map.at(tx, row) === "-" && from >= row + 1 - 0.001) floor = true;
      }
      if (floor) {
        y = row + 1;
        this.vy = 0;
        this.grounded = true;
      }
      this.y = y;
      return false;
    }
    if (!this.#hits(this.x, y, map)) {
      this.y = y;
      return false;
    }
    // Clipping a corner by a little slides around it instead of stopping the jump.
    for (const nudge of [0.12, -0.12, 0.24, -0.24]) {
      if (!this.#hits(this.x + nudge, y, map)) {
        this.x += nudge;
        this.y = y;
        return false;
      }
    }
    this.vy = 0;
    return true;
  }
}

/** A 2D camera with weight: it leads the hero, ignores small hops, and stays inside the level. */
export class Follow {
  x: number;
  y: number;
  #lead = 0;
  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }
  step(
    seconds: number,
    target: { x: number; y: number; facing?: number; grounded?: boolean },
    view: { width: number; height: number },
    level: { width: number; height: number },
  ) {
    this.#lead = damp(this.#lead, (target.facing ?? 0) * view.width * 0.12, 1.8, seconds);
    this.x = damp(this.x, target.x + this.#lead, 6, seconds);
    const drift = Math.abs(target.y - this.y) > view.height * 0.22;
    if (target.grounded !== false || drift) this.y = damp(this.y, target.y + view.height * 0.1, drift ? 7 : 3, seconds);
    const inside = (at: number, size: number, whole: number) =>
      whole <= size ? whole / 2 : clamp(at, size / 2, whole - size / 2);
    this.x = inside(this.x, view.width, level.width);
    // A tall phone shows more ground, so the hero stays above the thumbs.
    this.y = Math.max(this.y, view.height / 2 - Math.max(1, (view.height - 11) * 0.42));
  }
}

export const near = (a: { x: number; y: number }, b: { x: number; y: number }, reach: number) =>
  (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < reach * reach;

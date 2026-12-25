// Fast checks of the rules, with no browser: npm test
import assert from "node:assert/strict";
import { test } from "node:test";

import { input } from "../src/kit/input.ts";
import { crisp, damp, Follow, rng, Runner, TileMap } from "../src/kit/arcade.ts";
import { buildLevel, PIECES } from "../src/games/levels.ts";
import { Board, SIZE } from "../src/games/match.ts";

/** Plays a script: which way to push, and when jump is down. */
function drive(runner: Runner, map: TileMap, steps: number, way: number, jump: (n: number) => boolean, hz = 120) {
  let last = false;
  let since = Infinity;
  const path: { x: number; y: number }[] = [];
  const events = { jumps: 0, landings: 0 };
  for (let n = 0; n < steps; n += 1) {
    const now = jump(n);
    if (now && !last) since = 0;
    const done = runner.step(1 / hz, {
      move: { x: way, y: 0 },
      held: () => now,
      released: () => last && !now,
      buffered: (_action, seconds = 0.12) => {
        if (since > seconds) return false;
        since = Infinity;
        return true;
      },
    }, map);
    since += 1 / hz;
    last = now;
    events.jumps += Number(done.jumped);
    events.landings += Number(done.landed > 0);
    path.push({ x: runner.x, y: runner.y });
  }
  return { path, events, top: Math.max(...path.map((spot) => spot.y)) };
}

const flat = new TileMap(["                    ", "                    ", "                    ", "                    ", "                    ", "                    ", "####################"]);

test("a held jump reaches the height you set, at any step rate", () => {
  for (const hz of [60, 120, 240]) {
    const runner = new Runner(5, 1);
    drive(runner, flat, 10, 0, () => false, hz);
    const { top } = drive(runner, flat, hz, 0, () => true, hz);
    assert.ok(Math.abs(top - 1 - crisp.jump) < 0.35, `${hz} Hz reached ${(top - 1).toFixed(2)}`);
  }
});

test("a tapped jump is a small hop", () => {
  const runner = new Runner(5, 1);
  drive(runner, flat, 10, 0, () => false);
  const { top } = drive(runner, flat, 120, 0, (n) => n < 5);
  assert.ok(top - 1 < crisp.jump * 0.55, `reached ${(top - 1).toFixed(2)}`);
});

test("a jump just after the edge and just before landing both count", () => {
  const cliff = new TileMap(["            ", "            ", "            ", "            ", "#####       "]);
  const late = new Runner(4.5, 1);
  drive(late, cliff, 10, 0, () => false);
  let left = -1;
  const run = drive(late, cliff, 60, 1, (n) => {
    if (left < 0 && n > 0 && !late.grounded) left = n;
    return left >= 0 && n >= left + 6;
  });
  assert.equal(run.events.jumps, 1, "coyote time");

  const early = new Runner(5, 1);
  drive(early, flat, 10, 0, () => false);
  const first = drive(early, flat, 240, 0, (n) => n < 2);
  const lands = first.path.findIndex((spot, n) => n > 5 && spot.y === 1);
  const again = new Runner(5, 1);
  drive(again, flat, 10, 0, () => false);
  const buffered = drive(again, flat, 240, 0, (n) => n < 2 || (n >= lands - 8 && n < lands - 5));
  assert.equal(buffered.events.jumps, 2, "jump buffer");
});

test("walls stop the hero, ledges let it through from below only", () => {
  const map = new TileMap(["        ", "        ", "        ", "  ---   ", "      # ", "      # ", "########"]);
  const runner = new Runner(3, 1);
  drive(runner, map, 10, 0, () => false);
  drive(runner, map, 200, 0, (n) => n < 60);
  assert.equal(runner.y, 4, "stands on the ledge");
  const walker = new Runner(3, 1);
  drive(walker, map, 400, 1, () => false);
  assert.ok(Math.abs(walker.x - (6 - walker.width / 2)) < 0.01, `stopped at ${walker.x}`);
  assert.equal(walker.vx, 0);
});

test("smoothing gives the same answer at 30 and at 144 frames a second", () => {
  const after = (hz: number) => {
    let value = 0;
    for (let n = 0; n < hz; n += 1) value = damp(value, 10, 5, 1 / hz);
    return value;
  };
  assert.ok(Math.abs(after(30) - after(144)) < 1e-6);
  const camera = new Follow(0, 0);
  for (let n = 0; n < 600; n += 1) camera.step(1 / 60, { x: 500, y: 3 }, { width: 20, height: 11 }, { width: 100, height: 10 });
  assert.ok(camera.x <= 90, "the camera stays in the level");
});

test("every level is built the same from its seed and can be crossed", () => {
  for (const piece of PIECES) {
    assert.equal(piece.length, 10);
    assert.equal(new Set(piece.map((row) => row.length)).size, 1, piece.join("\n"));
    assert.ok(piece[8].startsWith("##") && piece[8].endsWith("##"), piece.join("\n"));
  }
  const text = (seed: number) => {
    const map = buildLevel(seed);
    let all = "";
    map.each((tile, x, y) => (all += `${tile}${x},${y};`));
    return all;
  };
  assert.equal(text(7), text(7));
  assert.notEqual(text(7), text(8));
  const reach = crisp.run * crisp.rise * 1.7; // a safe estimate of one jump, in tiles
  for (let seed = 1; seed < 60; seed += 1) {
    const map = buildLevel(seed);
    let gap = 0;
    for (let x = 0; x < map.width; x += 1) {
      const standing = [...Array(5).keys()].some((y) => (map.solid(x, y) || map.at(x, y) === "-") && map.at(x, y + 1) !== "^" && !map.solid(x, y + 1));
      gap = standing ? 0 : gap + 1;
      assert.ok(gap <= Math.floor(reach), `seed ${seed}: a gap of ${gap} at ${x}`);
    }
  }
});

test("the puzzle starts without a line, always has a move, and refills", () => {
  for (let seed = 1; seed < 40; seed += 1) {
    const board = new Board(seed);
    assert.equal(board.lines().length, 0);
    for (let turn = 0; turn < 24; turn += 1) {
      const hint = board.hint();
      assert.ok(hint, `seed ${seed} is stuck at move ${turn}`);
      board.swap(...hint);
      let chain = 1;
      while (board.clear(chain)) {
        chain += 1;
        assert.ok(chain < 60, "a chain that never ends");
      }
      assert.ok(chain > 1);
      assert.ok(board.columns.every((column) => column.length === SIZE));
      assert.equal(new Set(board.columns.flat().map((piece) => piece.id)).size, SIZE * SIZE);
      if (!board.hint()) board.shuffle();
    }
  }
});

test("a line of four leaves a star, and a star clears its row and column", () => {
  const board = new Board(3);
  board.columns.forEach((column, x) => column.forEach((piece, y) => (piece.kind = (x + y * 2) % 5)));
  for (const x of [0, 1, 2, 3]) board.columns[x][0].kind = 5;
  const first = board.clear(1, { x: 1, y: 0 });
  assert.deepEqual(first?.made.map(({ x, y, star }) => ({ x, y, star })), [{ x: 1, y: 0, star: true }]);
  board.columns.forEach((column, x) => column.forEach((piece, y) => (piece.kind = (x + y * 2) % 5)));
  for (const x of [0, 1, 2]) board.columns[x][0].kind = 5;
  const second = board.clear(1);
  assert.equal(second?.cleared.length, SIZE * 2 - 1);
});

test("the same seed gives the same numbers", () => {
  const list = (seed: number) => Array.from({ length: 5 }, ((random) => () => random.next())(rng(seed)));
  assert.deepEqual(list(42), list(42));
  assert.notDeepEqual(list(42), list(43));
});

test("a tap or swipe that is over before the next frame still counts", () => {
  const page = new EventTarget();
  const canvas = Object.assign(new EventTarget(), { setPointerCapture: () => undefined });
  Object.assign(globalThis, { innerWidth: 200, innerHeight: 200, addEventListener: page.addEventListener.bind(page) });
  const send = (target: EventTarget, type: string, detail: object) => target.dispatchEvent(Object.assign(new Event(type), detail));
  input.listen(canvas as unknown as HTMLElement);

  send(page, "keydown", { code: "Space" });
  send(page, "keyup", { code: "Space" });
  input.poll();
  assert.equal(input.pressed("jump"), true);
  input.endStep(1 / 60);
  input.poll();
  assert.equal(input.held("jump"), false);
  assert.equal(input.pressed("jump"), false);

  const finger = { pointerType: "touch", pointerId: 1, movementX: 0, movementY: 0 };
  send(canvas, "pointerdown", { ...finger, clientX: 50, clientY: 100 });
  send(canvas, "pointermove", { ...finger, clientX: 150, clientY: 100 });
  send(canvas, "pointerup", { ...finger, clientX: 150, clientY: 100 });
  assert.deepEqual(input.press, { x: -0.5, y: 0 });
  assert.equal(input.pointer.x, 0.5);
  input.endStep(1 / 60);
  assert.equal(input.press, null);
});

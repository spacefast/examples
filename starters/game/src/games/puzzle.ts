// Gem Drop: a match-three with 24 moves. match.ts decides, this file shows.
// Pieces are told apart by shape as well as color.
import * as THREE from "three";

import { glow, paint } from "../kit/art";
import { input, rumble } from "../kit/input";
import { light, looks } from "../kit/look";
import { sounds } from "../kit/sound";
import { ease, type Stage } from "../kit/stage";
import { hud } from "../kit/ui";
import { Board, type Cell, type Piece, SIZE } from "./match";

const MOVES = 24;
const COLORS = ["#ff5470", "#ffb93b", "#3ddc84", "#38b6ff", "#a970ff", "#ff7ad9"];

function shape(c: CanvasRenderingContext2D, kind: number, r: number) {
  c.beginPath();
  if (kind === 0) {
    c.moveTo(0, r * 0.9);
    c.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.7, -r * 1.15, 0, -r * 0.4);
    c.bezierCurveTo(r * 0.7, -r * 1.15, r * 1.5, -r * 0.1, 0, r * 0.9);
  } else if (kind === 1) c.arc(0, 0, r * 0.86, 0, Math.PI * 2);
  else if (kind === 2) return c.roundRect(-r * 0.76, -r * 0.76, r * 1.52, r * 1.52, r * 0.34);
  else {
    const sides = [0, 0, 0, 4, 6, 3][kind];
    const turn = kind === 4 ? Math.PI / 6 : -Math.PI / 2;
    for (let n = 0; n < sides; n += 1) {
      const angle = turn + (n / sides) * Math.PI * 2;
      const drop = kind === 5 ? r * 0.18 : 0;
      c.lineTo(Math.cos(angle) * r * 1.02, Math.sin(angle) * r * 1.02 + drop);
    }
  }
  c.closePath();
}

function gem(kind: number, star: boolean) {
  return paint(1, 1, (c, w) => {
    c.translate(w / 2, w / 2);
    const r = w * 0.38;
    const base = new THREE.Color(COLORS[kind]);
    const tone = (light: number) => `#${base.clone().offsetHSL(0, 0, light).getHexString()}`;
    c.lineWidth = w * 0.09;
    c.strokeStyle = tone(-0.2);
    shape(c, kind, r);
    c.stroke();
    const fill = c.createLinearGradient(0, -r, 0, r);
    fill.addColorStop(0, tone(0.13));
    fill.addColorStop(1, tone(-0.06));
    c.fillStyle = fill;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = "rgba(255,255,255,0.32)";
    c.beginPath();
    c.ellipse(-r * 0.1, -r * 0.72, r * 1.1, r * 0.55, -0.15, 0, 7);
    c.fill();
    c.restore();
    if (!star) return;
    c.fillStyle = "#ffffff";
    c.beginPath();
    for (let n = 0; n < 8; n += 1) {
      const angle = (n / 8) * Math.PI * 2 - Math.PI / 2;
      const out = n % 2 ? r * 0.18 : r * 0.62;
      c.lineTo(Math.cos(angle) * out, Math.sin(angle) * out);
    }
    c.fill();
  });
}

export function playPuzzle(stage: Stage, seed: number): Promise<{ points: number; won: boolean }> {
  light(stage, { ...looks.day, bloom: 0.3, vignette: 0.32, grain: 0.015, saturation: 1.05, contrast: 1.02 });
  stage.scene.background = new THREE.Color("#1a1440");
  const mood = sounds.tune({ seed: 23, tempo: 88, root: 131, volume: 0.4 });
  const board = new Board(seed);
  const pieces = new Map<number, THREE.Mesh>();
  const models = new Map<string, THREE.Mesh>();
  const model = ({ kind, star }: Piece) => {
    const key = `${kind}${star}`;
    if (!models.has(key)) models.set(key, gem(kind, star));
    return models.get(key)!.clone();
  };
  const spot = ({ x, y }: Cell) => new THREE.Vector3(x - SIZE / 2 + 0.5, y - SIZE / 2 + 0.5 - 0.5, 1);
  const place = (piece: Piece, cell: Cell) => {
    const mesh = model(piece);
    mesh.position.copy(spot(cell));
    stage.scene.add(mesh);
    pieces.set(piece.id, mesh);
    return mesh;
  };

  const tray = paint(SIZE + 0.5, SIZE + 0.5, (c, w) => {
    c.fillStyle = "#0f0b2b";
    c.beginPath();
    c.roundRect(0, 0, w, w, w * 0.045);
    c.fill();
    const unit = w / (SIZE + 0.5);
    for (let x = 0; x < SIZE; x += 1) {
      for (let y = 0; y < SIZE; y += 1) {
        c.fillStyle = (x + y) % 2 ? "#251d57" : "#2d2466";
        c.beginPath();
        c.roundRect((x + 0.28) * unit, (y + 0.28) * unit, unit * 0.94, unit * 0.94, unit * 0.2);
        c.fill();
      }
    }
  }, 96);
  tray.position.set(0, -0.5, 0);
  const ring = paint(1.1, 1.1, (c, w) => {
    c.strokeStyle = "#ffffff";
    c.lineWidth = w * 0.07;
    c.beginPath();
    c.roundRect(w * 0.06, w * 0.06, w * 0.88, w * 0.88, w * 0.22);
    c.stroke();
  });
  ring.visible = false;
  // Slow lights drift behind the tray, so the still screen is never still.
  const glows = [0, 3, 4].map((kind, n) => {
    const mesh = glow(COLORS[kind], 15, 0.4);
    mesh.position.z = -5 + n;
    return mesh;
  });
  stage.scene.add(...glows, tray, ring);
  board.columns.forEach((column, x) =>
    column.forEach((piece, y) => {
      const mesh = place(piece, { x, y });
      const to = mesh.position.y;
      mesh.position.y = to + 12;
      void stage.tween(0.5 + x * 0.05 + y * 0.03, (t) => (mesh.position.y = to + 12 * (1 - t)), ease.out);
    }),
  );

  let points = 0;
  let moves = MOVES;
  let chosen: Cell | null = null;
  let cursor: Cell = { x: 3, y: 4 };
  let keys = false;
  let busy = true;
  let idle = 0;
  let time = 0;
  let dragged = false;
  let stick = 0;
  let repeating = false;
  void stage.tween(1, () => undefined).then(() => (busy = false));

  const under = (at: { x: number; y: number }): Cell | null => {
    const x = Math.floor((at.x * stage.world.width) / 2 + SIZE / 2);
    const y = Math.floor((at.y * stage.world.height) / 2 + SIZE / 2 + 0.5);
    return board.at({ x, y }) ? { x, y } : null;
  };

  return new Promise((done) => {
    const slide = (piece: Piece, cell: Cell, seconds: number, curve = ease.out) => {
      const mesh = pieces.get(piece.id)!;
      const from = mesh.position.clone();
      const to = spot(cell);
      return stage.tween(seconds, (t) => mesh.position.lerpVectors(from, to, t), curve);
    };

    async function trySwap(a: Cell, b: Cell) {
      busy = true;
      chosen = null;
      const [one, two] = [board.at(a)!, board.at(b)!];
      sounds.play("click", { pitch: 1.2 });
      board.swap(a, b);
      await Promise.all([slide(one, b, 0.15), slide(two, a, 0.15)]);
      if (!board.lines().length) {
        // Say no with motion: it goes back, with a little shake of the head.
        sounds.play("lose", { pitch: 1.6, volume: 0.35 });
        board.swap(a, b);
        await Promise.all([slide(one, a, 0.2, ease.back), slide(two, b, 0.2, ease.back)]);
        busy = false;
        return;
      }
      moves -= 1;
      let moved: Cell | undefined = b;
      for (let chain = 1; ; chain += 1) {
        const result = board.clear(chain, moved);
        if (!result) break;
        moved = undefined;
        points += result.points;
        await pop(result, chain);
      }
      if (!board.hint()) {
        board.shuffle();
        sounds.play("dash");
        await Promise.all(board.columns.flatMap((column, x) => column.map((piece, y) => slide(piece, { x, y }, 0.5, ease.inOut))));
      }
      mood.energy = 1 - moves / MOVES;
      busy = false;
      idle = 0;
      if (moves > 0) return;
      busy = true;
      sounds.silence();
      sounds.play("win");
      stage.punch(0.08);
      await stage.tween(1.2, () => undefined);
      stage.run(() => undefined);
      done({ points, won: true });
    }

    async function pop(result: NonNullable<ReturnType<Board["clear"]>>, chain: number) {
      const middle = result.cleared.reduce((sum, cell) => sum.add(spot(cell)), new THREE.Vector3()).divideScalar(result.cleared.length);
      const big = result.cleared.length > 6;
      // Each link of a chain sounds a step higher: the ear counts it for free.
      sounds.play("pickup", { pitch: 0.85 + chain * 0.15, vary: 0 });
      if (big || result.made.length) {
        sounds.play("explode", { pitch: 1.5, volume: 0.5 });
        stage.freeze(0.05);
        rumble(0.6, 90);
      }
      stage.shake(Math.min(0.5, 0.06 + result.cleared.length * 0.022 + chain * 0.04));
      if (chain > 1) stage.punch(0.012 * chain);
      stage.float(chain > 1 ? `+${result.points}  ×${chain}` : `+${result.points}`, middle, chain > 1 ? "#ffd23f" : "#ffffff");
      await Promise.all(
        result.cleared.map((cell) => {
          const mesh = pieces.get(cell.id)!;
          pieces.delete(cell.id);
          stage.burst({ x: mesh.position.x, y: mesh.position.y }, { color: [COLORS[cell.kind], "#ffffff"], count: big ? 7 : 10, speed: 4.6, gravity: 8, seconds: 0.55 });
          return stage
            .tween(0.16, (t) => mesh.scale.setScalar(1 + t * 0.35 - t * t * 1.35), ease.linear)
            .then(() => void stage.scene.remove(mesh));
        }),
      );
      for (const star of result.made) {
        const mesh = place(star, star);
        void stage.tween(0.35, (t) => mesh.scale.setScalar(t), ease.back);
      }
      const falls = board.columns.flatMap((column, x) =>
        column.map((piece, y) => {
          const from = result.fell.get(piece.id);
          const mesh = pieces.get(piece.id) ?? place(piece, { x, y: from ?? y });
          const to = spot({ x, y });
          const drop = mesh.position.y - to.y;
          if (drop < 0.01) return null;
          const seconds = 0.1 + Math.sqrt(drop) * 0.115;
          const start = mesh.position.y;
          mesh.visible = false;
          return stage
            .tween(seconds, (t) => {
              mesh.position.y = start + (to.y - start) * t;
              mesh.visible = mesh.position.y < SIZE / 2 - 0.3;
            }, ease.in)
            .then(() => stage.squash(mesh, 0.22, 0.24));
        }),
      );
      await Promise.all(falls);
      sounds.play("land", { volume: 0.35 });
    }

    stage.run((seconds) => {
      time += seconds;
      idle += seconds;
      glows.forEach((mesh, n) => mesh.position.set(Math.sin(time * 0.13 + n * 2.1) * 7, Math.cos(time * 0.17 + n * 1.7) * 4, -5 + n));
      const { pointer, press } = input;
      if (!busy) {
        const cell = press && under(press);
        if (cell) {
          keys = false;
          dragged = false;
          const next = chosen && Math.abs(chosen.x - cell.x) + Math.abs(chosen.y - cell.y) === 1;
          if (next) void trySwap(chosen!, cell);
          else {
            chosen = cell;
            stage.squash(pieces.get(board.at(cell)!.id)!, -0.2);
            sounds.play("click");
          }
        }
        // A swipe does the same as two taps, even one that is over by now.
        const over = (pointer.down || press) && under(pointer);
        if (!busy && chosen && over && !dragged && Math.abs(chosen.x - over.x) + Math.abs(chosen.y - over.y) === 1) {
          dragged = true;
          void trySwap(chosen, over);
        }
        stick -= seconds;
        const { x, y } = input.move;
        if (Math.hypot(x, y) < 0.4) [stick, repeating] = [0, false];
        else if (stick <= 0) {
          stick = repeating ? 0.14 : 0.3; // a tap is one step, holding runs on
          repeating = true;
          keys = true;
          const way = Math.abs(x) > Math.abs(y) ? { x: Math.sign(x), y: 0 } : { x: 0, y: Math.sign(y) };
          const to = { x: cursor.x + way.x, y: cursor.y + way.y };
          if (board.at(to)) {
            if (chosen) void trySwap(chosen, to);
            cursor = to;
          }
        }
        if (input.pressed("jump")) {
          keys = true;
          chosen = chosen ? null : { ...cursor };
          sounds.play("click");
        }
      }
      const mark = chosen ?? (keys ? cursor : null);
      ring.visible = Boolean(mark) && !busy;
      if (mark) ring.position.copy(spot(mark)).setZ(3);
      ring.scale.setScalar(chosen ? 1 + Math.sin(time * 9) * 0.05 : 0.94);
      // After a while, a good move wiggles.
      if (!busy && idle > 7) {
        const hint = board.hint();
        idle = 4;
        for (const spotted of hint ?? []) stage.squash(pieces.get(board.at(spotted)!.id)!, 0.25, 0.7);
      }
      hud({ Points: points, Moves: moves });
    });
  });
}

// The puzzle's rules, with no drawing: find lines, clear them, drop, refill.
// Everything random comes from the seed, so a challenged friend gets the same board.
import { type Random, rng } from "../kit/arcade.ts";

export const SIZE = 8;
export const KINDS = 6;

/** `star` clears its whole row and column. Four or more in a line leave one. */
export type Piece = { id: number; kind: number; star: boolean };
export type Cell = { x: number; y: number };
export type Clear = { cleared: (Cell & Piece)[]; made: (Cell & Piece)[]; fell: Map<number, number>; points: number };

export class Board {
  /** By column, from the bottom up. */
  readonly columns: Piece[][];
  #random: Random;
  #ids = 0;

  constructor(seed: number) {
    this.#random = rng(seed);
    this.columns = [];
    for (let x = 0; x < SIZE; x += 1) {
      const column: Piece[] = [];
      this.columns.push(column);
      for (let y = 0; y < SIZE; y += 1) {
        // Never start with a line already made.
        const barred = [
          y > 1 && column[y - 1].kind === column[y - 2].kind ? column[y - 1].kind : -1,
          x > 1 && this.columns[x - 1][y].kind === this.columns[x - 2][y].kind ? this.columns[x - 1][y].kind : -1,
        ];
        column.push(this.#make(barred));
      }
    }
    if (!this.hint()) this.shuffle();
  }

  at = ({ x, y }: Cell): Piece | undefined => this.columns[x]?.[y];

  swap(a: Cell, b: Cell) {
    const one = this.columns[a.x][a.y];
    this.columns[a.x][a.y] = this.columns[b.x][b.y];
    this.columns[b.x][b.y] = one;
  }

  /** Every run of three or more. */
  lines(): Cell[][] {
    const found: Cell[][] = [];
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      for (let x = 0; x < SIZE; x += 1) {
        for (let y = 0; y < SIZE; y += 1) {
          const { kind } = this.columns[x][y];
          if (this.at({ x: x - dx, y: y - dy })?.kind === kind) continue;
          const run: Cell[] = [];
          for (let n = 0; this.at({ x: x + dx * n, y: y + dy * n })?.kind === kind; n += 1) run.push({ x: x + dx * n, y: y + dy * n });
          if (run.length >= 3) found.push(run);
        }
      }
    }
    return found;
  }

  /** Clear once and let pieces fall. Null when nothing matches. `chain` starts at 1. */
  clear(chain: number, moved?: Cell): Clear | null {
    const lines = this.lines();
    if (!lines.length) return null;
    const gone = new Map<string, Cell>();
    const queue = lines.flat();
    while (queue.length) {
      const cell = queue.pop() as Cell;
      const key = `${cell.x},${cell.y}`;
      if (gone.has(key)) continue;
      gone.set(key, cell);
      // A star takes its row and column, and sets off any star in them.
      if (this.at(cell)?.star) for (let n = 0; n < SIZE; n += 1) queue.push({ x: n, y: cell.y }, { x: cell.x, y: n });
    }
    const made: Clear["made"] = [];
    for (const line of lines) {
      if (line.length < 4) continue;
      const at = line.find((cell) => cell.x === moved?.x && cell.y === moved?.y) ?? line[Math.floor(line.length / 2)];
      made.push({ ...at, id: ++this.#ids, kind: (this.at(at) as Piece).kind, star: true });
    }
    const cleared = [...gone.values()].map((cell) => ({ ...cell, ...(this.at(cell) as Piece) }));
    const fell = new Map<number, number>();
    for (let x = 0; x < SIZE; x += 1) {
      const kept: Piece[] = [];
      this.columns[x].forEach((piece, y) => {
        const star = made.find((item) => item.x === x && item.y === y);
        if (star) kept.push({ id: star.id, kind: star.kind, star: true });
        else if (!gone.has(`${x},${y}`)) kept.push(piece);
      });
      for (let n = 0; kept.length < SIZE; n += 1) {
        const piece = this.#make([]);
        fell.set(piece.id, SIZE + n);
        kept.push(piece);
      }
      this.columns[x] = kept;
    }
    return { cleared, made, fell, points: cleared.length * 10 * chain + made.length * 50 };
  }

  /** A swap that makes a line, or null when the board is stuck. */
  hint(): [Cell, Cell] | null {
    for (let x = 0; x < SIZE; x += 1) {
      for (let y = 0; y < SIZE; y += 1) {
        for (const other of [{ x: x + 1, y }, { x, y: y + 1 }]) {
          if (!this.at(other)) continue;
          this.swap({ x, y }, other);
          const works = this.lines().length > 0;
          this.swap({ x, y }, other);
          if (works) return [{ x, y }, other];
        }
      }
    }
    return null;
  }

  /** Deal the same pieces again until a move exists and no line does. */
  shuffle() {
    for (let attempt = 0; attempt < 500; attempt += 1) {
      const pieces = this.#random.shuffle(this.columns.flat());
      for (let x = 0; x < SIZE; x += 1) this.columns[x] = pieces.slice(x * SIZE, (x + 1) * SIZE);
      if (!this.lines().length && this.hint()) return;
    }
  }

  #make(barred: number[]): Piece {
    const kinds = Array.from({ length: KINDS }, (_, n) => n).filter((kind) => !barred.includes(kind));
    return { id: ++this.#ids, kind: this.#random.pick(kinds), star: false };
  }
}

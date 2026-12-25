// Guest scores and saves. No sign-in: a browser keeps a random key, and the
// Space stores only that key's hash.
import { createHash, randomUUID } from "node:crypto";

import { mutation, query } from "spacepress";
import { HttpError } from "spacepress/server";

/**
 * Every leaderboard, and the most an honest player can earn. `perSecond` is a
 * great player's pace, `bonus` the largest single award. Set both from your
 * own play: a score above them is refused.
 */
const BOARDS: Record<string, { perSecond: number; bonus: number }> = {
  arena: { perSecond: 90, bonus: 100 },
  platformer: { perSecond: 120, bonus: 1000 },
  puzzle: { perSecond: 200, bonus: 3000 },
};

// Extend this for your players. It is a first net, not moderation: an editor
// can delete any score.
const BLOCKED = ["fuck", "shit", "cunt", "bitch", "nazi", "hitler", "rape", "porn", "whore", "slut"];

const hash = (key: string) => createHash("sha256").update(key).digest("hex");
const now = () => Math.floor(Date.now() / 1000);

function player(key: string) {
  if (key.length < 20 || key.length > 80) throw new HttpError(422, "invalid_key", "Unknown player.", "/key");
  return hash(key);
}

function board(name: string) {
  const rule = BOARDS[name];
  if (!rule) throw new HttpError(422, "unknown_board", "Unknown leaderboard.", "/board");
  return rule;
}

function cleanName(name: string) {
  const text = name.replace(/[^\p{L}\p{N} _.-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 20);
  const plain = text
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/[1!]/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/[^a-z]/g, "");
  return text === "" || BLOCKED.some((word) => plain.includes(word)) ? "Player" : text;
}

/** Start the clock. The seed makes the level: a challenged friend plays the same one. */
export const startRun = mutation(
  { access: "anyone", agents: false, rateLimit: "60/min" },
  async ({ db }, input: { board: string; key: string; beat?: number }) => {
    board(input.board);
    const who = player(input.key);
    const old = await db.system.runs.list({ where: { startedAt: { lt: now() - 86400 } }, limit: 20 });
    for (const row of old) await db.system.runs.delete(row.id);
    const rival = input.beat ? await db.system.scores.get(input.beat) : null;
    const seed = rival && rival.board === input.board ? rival.seed : Math.floor(Math.random() * 2000000000);
    const run = randomUUID();
    await db.system.runs.create({ run, board: input.board, player: who, seed, startedAt: now() });
    return { run, seed };
  },
);

/** Save a finished run once, if its points were possible in the time it took. */
export const submitScore = mutation(
  { access: "anyone", agents: false, rateLimit: "30/min" },
  async ({ db }, input: { run: string; key: string; name: string; points: number }) => {
    const who = player(input.key);
    const started = await db.system.runs.get({ run: input.run });
    if (!started || started.player !== who) throw new HttpError(404, "unknown_run", "This run is not open.", "/run");
    const rule = board(started.board);
    const seconds = now() - started.startedAt + 1;
    if (!Number.isInteger(input.points) || input.points < 0 || input.points > seconds * rule.perSecond + rule.bonus) {
      throw new HttpError(422, "impossible_score", "That score is not possible in this time.", "/points");
    }
    const row = await db.system.scores.create({
      board: started.board,
      name: cleanName(input.name),
      points: input.points,
      seed: started.seed,
      player: who,
      run: input.run,
    });
    await db.system.runs.delete(started.id);
    const above = await db.system.scores.count({
      where: { board: started.board, points: { gt: input.points } },
    });
    return { id: row.id, name: row.name, points: row.points, rank: above + 1 };
  },
);

/** The best run of each player. */
export const topScores = query({ access: "anyone" }, async ({ db }, input: { board: string }) => {
  board(input.board);
  const rows = await db.system.scores.list({
    where: { board: input.board },
    orderBy: { points: "desc" },
    limit: 100,
  });
  const seen: string[] = [];
  const best: { id: number; name: string; points: number }[] = [];
  for (const row of rows) {
    if (seen.includes(row.player) || best.length >= 10) continue;
    seen.push(row.player);
    best.push({ id: row.id, name: row.name, points: row.points });
  }
  return best;
});

/** What a "Beat my score" link leads to. */
export const challenge = query({ access: "anyone" }, async ({ db }, input: { id: number }) => {
  const row = await db.system.scores.get(input.id);
  if (!row) throw new HttpError(404, "unknown_score", "This challenge is gone.", "/id");
  return { id: row.id, board: row.board, name: row.name, points: row.points };
});

/** Keep a guest's progress: any JSON text up to 16,000 characters. */
export const saveGame = mutation(
  { access: "anyone", agents: false, rateLimit: "30/min" },
  async ({ db }, input: { key: string; data: string }) => {
    const who = player(input.key);
    if (input.data.length > 16000) throw new HttpError(422, "save_too_large", "This save is too large.", "/data");
    const row = await db.system.saves.get({ player: who });
    if (row) await db.system.saves.update(row.id, { data: input.data, savedAt: now() });
    else await db.system.saves.create({ player: who, data: input.data, savedAt: now() });
    return { savedAt: now() };
  },
);

/** A mutation, so the player's key travels in the body and never in a URL. */
export const loadGame = mutation(
  { access: "anyone", agents: false, rateLimit: "60/min" },
  async ({ db }, input: { key: string }) => {
    const row = await db.system.saves.get({ player: player(input.key) });
    return row ? { data: row.data, savedAt: row.savedAt } : { data: null, savedAt: 0 };
  },
);

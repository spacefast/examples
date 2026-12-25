// Join codes. These actions introduce two browsers to each other, then step
// aside: the game itself travels directly between the players over WebRTC.
import { createHash, randomUUID } from "node:crypto";

import { mutation } from "spacepress";
import { HttpError } from "spacepress/server";

// No vowels and no look-alikes, so a code never spells a word or reads as two.
const LETTERS = "BCDFGHJKLMNPQRSTVWXZ";
const OPEN_FOR = 2 * 60 * 60;
const KNOCK_FOR = 90;

const hash = (key: string) => createHash("sha256").update(key).digest("hex");
const now = () => Math.floor(Date.now() / 1000);

/** Open a lobby. `hostKey` proves later calls come from the host. */
export const openRoom = mutation(
  { access: "anyone", agents: false, rateLimit: "20/min" },
  async ({ db }, input: { game: string }) => {
    const stale = await db.system.rooms.list({ where: { expiresAt: { lt: now() } }, limit: 20 });
    for (const room of stale) await db.system.rooms.delete(room.id);
    const hostKey = randomUUID();
    for (let attempt = 0; attempt < 8; attempt += 1) {
      let code = "";
      for (let n = 0; n < 4; n += 1) code += LETTERS.charAt(Math.floor(Math.random() * LETTERS.length));
      if (await db.system.rooms.get({ code })) continue;
      await db.system.rooms.create({
        code,
        host: hash(hostKey),
        game: input.game.slice(0, 40),
        expiresAt: now() + OPEN_FOR,
      });
      return { code, hostKey };
    }
    throw new HttpError(503, "no_free_code", "Every code is taken. Try again.");
  },
);

/** Ask to come in, with this browser's connection offer. */
export const knock = mutation(
  { access: "anyone", agents: false, rateLimit: "60/min" },
  async ({ db }, input: { code: string; peer: string; offer: string }) => {
    const code = input.code.toUpperCase();
    const room = await db.system.rooms.get({ code });
    if (!room) throw new HttpError(404, "unknown_code", "No game has that code.", "/code");
    if (room.expiresAt < now()) throw new HttpError(404, "unknown_code", "That game is over.", "/code");
    if (input.peer.length < 20 || input.peer.length > 64 || input.offer.length > 12000) {
      throw new HttpError(422, "invalid_offer", "This browser sent an unreadable offer.", "/offer");
    }
    const stale = await db.system.knocks.list({ where: { expiresAt: { lt: now() } }, limit: 40 });
    for (const row of stale) await db.system.knocks.delete(row.id);
    if ((await db.system.knocks.count({ where: { code } })) >= 16) {
      throw new HttpError(429, "room_busy", "Too many players are joining. Try again in a moment.");
    }
    await db.system.knocks.create({ code, peer: input.peer, offer: input.offer, expiresAt: now() + KNOCK_FOR });
    return { game: room.game };
  },
);

/** The host reads who is waiting and answers in the same call. */
export const hostRoom = mutation(
  { access: "anyone", agents: false, rateLimit: "600/min" },
  async ({ db }, input: { code: string; hostKey: string; answers: { peer: string; answer: string }[]; close?: boolean }) => {
    const room = await db.system.rooms.get({ code: input.code });
    if (!room) throw new HttpError(404, "unknown_code", "This room is closed.", "/code");
    if (room.host !== hash(input.hostKey)) throw new HttpError(403, "not_host", "Only the host can do this.", "/hostKey");
    if (input.close) {
      await db.system.rooms.delete(room.id);
      return { waiting: [] };
    }
    for (const reply of input.answers.slice(0, 16)) {
      const row = await db.system.knocks.get({ peer: reply.peer });
      if (row && row.code === input.code && reply.answer.length <= 12000) {
        await db.system.knocks.update(row.id, { answer: reply.answer });
      }
    }
    const rows = await db.system.knocks.list({
      where: { code: input.code, answer: { isNull: true }, expiresAt: { gte: now() } },
      limit: 16,
    });
    return { waiting: rows.map((row) => ({ peer: row.peer, offer: row.offer })) };
  },
);

/** A waiting player asks for the host's reply. `peer` is random, so only they can. */
export const awaitAnswer = mutation(
  { access: "anyone", agents: false, rateLimit: "600/min" },
  async ({ db }, input: { peer: string }) => {
    const row = await db.system.knocks.get({ peer: input.peer });
    if (!row || !row.answer) return { answer: null };
    await db.system.knocks.delete(row.id);
    return { answer: row.answer };
  },
);

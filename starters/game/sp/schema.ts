import { f, table } from "spacepress";

// Guests write only through the actions in game.ts and rooms.ts. Nobody can
// create or change a row directly. An editor can delete a score.
const guarded = { create: false, update: false, delete: "editor" } as const;

/** One finished run on a leaderboard. The score page and its card read it signed out. */
export const scores = table(
  {
    board: f.text().max(40),
    name: f.text().min(1).max(20),
    points: f.integer(),
    seed: f.integer(),
    /** SHA-256 of the guest's key. The key itself is never stored. */
    player: f.text().max(64).access({ read: "editor" }),
    run: f.text().max(36).access({ read: "editor" }),
  },
  { access: { read: "anyone", ...guarded } },
)
  .index(["board", "points"])
  .index(["run"], { unique: true });

/** A run in progress: when it started, so a score can be checked against the clock. */
export const runs = table(
  {
    run: f.text().max(36),
    board: f.text().max(40),
    player: f.text().max(64),
    seed: f.integer(),
    startedAt: f.integer(),
  },
  { access: { read: "editor", ...guarded } },
)
  .index(["run"], { unique: true })
  .index(["startedAt"]);

/** One saved game per guest. */
export const saves = table(
  { player: f.text().max(64), data: f.text().max(16000), savedAt: f.integer() },
  { access: { read: "editor", ...guarded } },
).index(["player"], { unique: true });

/** A multiplayer lobby. It only introduces players: the game never passes through it. */
export const rooms = table(
  { code: f.text().max(4), host: f.text().max(64), game: f.text().max(40), expiresAt: f.integer() },
  { access: { read: "editor", ...guarded } },
)
  .index(["code"], { unique: true })
  .index(["expiresAt"]);

/** A player asking to come in, and the host's reply. */
export const knocks = table(
  {
    code: f.text().max(4),
    peer: f.text().max(64),
    offer: f.text().max(12000),
    answer: f.text().max(12000).optional(),
    expiresAt: f.integer(),
  },
  { access: { read: "editor", ...guarded } },
)
  .index(["peer"], { unique: true })
  .index(["code"])
  .index(["expiresAt"]);

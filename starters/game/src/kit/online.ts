// Scores, saves and "Beat my score" links, with no sign-in. The matching
// server code is in sp/game.ts.

export class ActionError extends Error {
  constructor(message: string, readonly code: string, readonly status: number) {
    super(message);
  }
}

/** Call an action in sp/ by its name. */
export async function act<T>(name: string, body: unknown = {}): Promise<T> {
  const answer = await fetch(`/wp-json/spacepress/v1/actions/${name}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await answer.json().catch(() => null);
  if (!answer.ok) throw new ActionError(json?.detail ?? json?.message ?? "The game could not reach its Space.", json?.code ?? "offline", answer.status);
  return json.data as T;
}

const ADJECTIVES = ["Swift", "Brave", "Sunny", "Lucky", "Cosmic", "Fuzzy", "Mighty", "Sneaky", "Golden", "Jolly"];
const ANIMALS = ["Otter", "Falcon", "Panda", "Gecko", "Badger", "Dolphin", "Lynx", "Puffin", "Yak", "Fox"];
const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];

export const player = {
  /**
   * This browser's secret. Whoever has it can change this player's save, so
   * it goes only into request bodies and the link the player asks for.
   */
  get key(): string {
    const moved = new URLSearchParams(location.hash.slice(1)).get("player");
    if (moved && /^[a-f0-9]{32}$/.test(moved)) {
      localStorage.setItem("player", moved);
      history.replaceState(null, "", location.pathname + location.search);
    }
    let key = localStorage.getItem("player");
    if (!key) {
      key = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, "0")).join("");
      localStorage.setItem("player", key);
    }
    return key;
  },
  get name(): string {
    let name = localStorage.getItem("name");
    if (!name) localStorage.setItem("name", (name = `${pick(ADJECTIVES)} ${pick(ANIMALS)}`));
    return name;
  },
  set name(value: string) {
    localStorage.setItem("name", value.trim().slice(0, 20) || `${pick(ADJECTIVES)} ${pick(ANIMALS)}`);
  },
  /** Opens this player's save on another device. The part after # is never sent to a server. */
  get moveLink() {
    return `${location.origin}/#player=${this.key}`;
  },
};

export type Score = { id: number; name: string; points: number };
export type Saved = Score & { rank: number };
export type Rival = Score & { board: string };

/**
 * Start a run and get its seed. Build the level from the seed, so a challenged
 * friend plays the same one. Offline, the game still runs; the score stays here.
 */
export async function startRun(board: string, beat?: number) {
  const started = await act<{ run: string; seed: number }>("startRun", { board, key: player.key, beat }).catch(() => null);
  return {
    seed: started?.seed ?? Math.floor(Math.random() * 2e9),
    online: started !== null,
    async submit(points: number): Promise<Saved | null> {
      const best = Math.max(points, Number(localStorage.getItem(`best:${board}`)) || 0);
      localStorage.setItem(`best:${board}`, String(best));
      if (!started) return null;
      return act<Saved>("submitScore", { run: started.run, key: player.key, name: player.name, points: Math.round(points) });
    },
  };
}

export const localBest = (board: string) => Number(localStorage.getItem(`best:${board}`)) || 0;
export const topScores = (board: string) => act<Score[]>("topScores", { board });
export const rival = (id: number) => act<Rival>("challenge", { id });

/** The challenge this page was opened with: /?beat=12, or /s/12/ in local development. */
export function challengeId() {
  const id = Number(new URLSearchParams(location.search).get("beat") ?? location.pathname.match(/^\/s\/(\d+)/)?.[1]);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** Open the phone's share sheet, or copy the link. Returns what happened. */
export async function shareScore(score: Score, game: string): Promise<"shared" | "copied" | "closed"> {
  const url = `${location.origin}/s/${score.id}/`;
  const text = `I scored ${score.points} in ${game}. Beat that!`;
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    return navigator.share({ text, url }).then(() => "shared" as const, () => "closed" as const);
  }
  await navigator.clipboard.writeText(`${text} ${url}`);
  return "copied";
}

type Stored<T> = { data: T; savedAt: number };

/** The newest save, from this browser or from the Space. */
export async function loadSave<T>(): Promise<T | null> {
  const here = JSON.parse(localStorage.getItem("save") ?? "null") as Stored<T> | null;
  const there = await act<{ data: string | null; savedAt: number }>("loadGame", { key: player.key }).catch(() => null);
  if (there?.data && there.savedAt > (here?.savedAt ?? 0)) return JSON.parse(there.data) as T;
  return here?.data ?? null;
}

let timer = 0;

/** Save here at once, and in the Space a moment later. Call it as often as you like. */
export function save(data: unknown) {
  localStorage.setItem("save", JSON.stringify({ data, savedAt: Math.floor(Date.now() / 1000) }));
  clearTimeout(timer);
  timer = window.setTimeout(() => void act("saveGame", { key: player.key, data: JSON.stringify(data) }).catch(() => undefined), 1500);
}

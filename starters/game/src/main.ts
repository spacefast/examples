// The menu, and the way from one game to the next. Three samples share it:
// keep the one closest to your idea and delete the others.
import { input } from "./kit/input";
import type { Guest, Host } from "./kit/net";
import { ActionError, challengeId, localBest, player, type Rival, rival, type Score, shareScore, startRun, topScores } from "./kit/online";
import { sounds } from "./kit/sound";
import { Stage, type StageOptions } from "./kit/stage";
import { button, closeScreen, countdown, countUp, h, hud, qr, screen, toast } from "./kit/ui";

type Game = {
  title: string;
  about: string;
  color: string;
  stage: StageOptions;
  touch: Parameters<typeof input.touch>[0];
  help: string;
  touchHelp: string;
  play: (stage: Stage, seed: number, host?: Host) => Promise<{ points: number; table?: { name: string; color: string; points: number }[] }>;
};

const DASH = { stick: true, buttons: [{ action: "jump", label: "Dash" }] };

// Each game loads when it is picked, so the menu opens at once.
const games: Record<string, Game> = {
  arena: {
    title: "Crystal Rush",
    about: "3D. Grab crystals, dash through shadows. One to eight players.",
    color: "#c4532d",
    stage: { view: "3d" },
    touch: DASH,
    help: "Move with WASD, dash with Space",
    touchHelp: "Drag to move, tap Dash to break shadows",
    play: async (stage, seed, host) => {
      const { playArena } = await import("./games/arena");
      return playArena(stage, seed, { name: player.name, controls: () => input }, host);
    },
  },
  platformer: {
    title: "Lantern Run",
    about: "2D platformer. Run, stomp, and beat the clock.",
    color: "#7d3a78",
    stage: { view: "2d", height: 11, minWidth: 13 },
    touch: { stick: true, buttons: [{ action: "jump", label: "Jump" }] },
    help: "Run with A and D, jump with Space",
    touchHelp: "Drag to run, hold Jump to jump higher",
    play: async (stage, seed) => (await import("./games/platformer")).playPlatformer(stage, seed),
  },
  puzzle: {
    title: "Gem Drop",
    about: "Puzzle. Match three, chain them, 24 moves.",
    color: "#4630a8",
    stage: { view: "2d", height: 11, minWidth: 9 },
    touch: undefined,
    help: "Swipe a gem, or use the arrow keys and Space",
    touchHelp: "Swipe a gem to swap it",
    play: async (stage, seed) => (await import("./games/puzzle")).playPuzzle(stage, seed),
  },
};

let stage: Stage | null = null;

/** A fresh canvas per game: 2D and 3D need different ones. */
function newStage(options: StageOptions) {
  stage?.dispose();
  const old = document.querySelector("#game") as HTMLCanvasElement;
  const canvas = old.cloneNode() as HTMLCanvasElement;
  old.replaceWith(canvas);
  stage = new Stage(canvas, options);
  return stage;
}

const sorry = (error: unknown) => {
  toast(error instanceof ActionError || error instanceof Error ? error.message : "Something went wrong.");
};

const nameField = () =>
  h("input", {
    class: "text", type: "text", maxLength: 20, value: player.name, "aria-label": "Your name", autocomplete: "off", spellcheck: false,
    onchange: (event: Event) => (player.name = (event.target as HTMLInputElement).value),
  });

function menu() {
  hud(null);
  input.touch();
  sounds.silence();
  const choices = Object.entries(games).map(([board, game]) => {
    const card = button(null, () => void play(board));
    card.style.background = game.color;
    card.append(h("span", {}, game.title), h("small", {}, game.about));
    return card;
  });
  choices[0].classList.add("main-choice");
  screen(
    h("h1", {}, "Three small games"),
    h("div", { class: "games" }, ...choices),
    h("div", { class: "row" }, button("Play together", () => void hostLobby(), "main"), button("Enter a code", () => joinScreen())),
    h("div", { class: "row" }, muteButton()),
  ).classList.add("wide");
}

function muteButton() {
  const toggle: HTMLButtonElement = button(sounds.muted ? "Sound is off" : "Sound is on", () => {
    sounds.muted = !sounds.muted;
    toggle.textContent = sounds.muted ? "Sound is off" : "Sound is on";
  }, "quiet");
  return toggle;
}

async function play(board: string, beat?: Rival) {
  const game = games[board];
  await sounds.start();
  closeScreen();
  const run = await startRun(board, beat?.id);
  const here = newStage(game.stage);
  input.touch(game.touch);
  toast(beat ? `Beat ${beat.points} to win` : matchMedia("(pointer: coarse)").matches ? game.touchHelp : game.help);
  const unwatch = pausable(here);
  const { points } = await game.play(here, run.seed);
  unwatch();
  input.touch();
  const last = localBest(board);
  const saved = await run.submit(points).catch((error) => {
    sorry(error);
    return null;
  });
  await over(board, points, last, saved, beat);
}

/** Escape, the pause button or a hidden tab stops a solo game until the player is ready. */
function pausable(here: Stage) {
  const pause = () => {
    if (here.paused) return;
    here.paused = true;
    screen(
      h("h1", {}, "Paused"),
      h("div", { class: "row" },
        button("Continue", () => {
          closeScreen();
          here.paused = false;
        }, "main"),
        muteButton(),
        button("Leave", () => {
          unwatch();
          menu();
        }, "quiet"),
      ),
    );
  };
  const corner = h("button", { type: "button", class: "pause", "aria-label": "Pause", onclick: pause });
  document.body.append(corner);
  const key = (event: KeyboardEvent) => ["Escape", "KeyP"].includes(event.code) && pause();
  const hidden = () => document.hidden && pause();
  addEventListener("keydown", key);
  document.addEventListener("visibilitychange", hidden);
  const unwatch = () => {
    corner.remove();
    removeEventListener("keydown", key);
    document.removeEventListener("visibilitychange", hidden);
  };
  return unwatch;
}

async function over(board: string, points: number, last: number, saved: Awaited<ReturnType<Awaited<ReturnType<typeof startRun>>["submit"]>>, beat?: Rival) {
  const { title } = games[board];
  const won = beat && points > beat.points;
  const line = beat
    ? won ? `You beat ${beat.name}'s ${beat.points}!` : `${beat.name} still leads with ${beat.points}.`
    : points > last && last > 0 ? "Your new best!" : last > 0 ? `Your best is ${Math.max(last, points)}.` : "First score on the board.";
  const list = h("ol", { class: "scores" });
  screen(
    h("h2", {}, title),
    countUp(points),
    h("p", {}, saved ? `${line} You are number ${saved.rank}.` : line),
    h("div", { class: "row" },
      button("Play again", () => void play(board, beat), "main"),
      saved && button("Dare a friend", () => void shareScore(saved, title).then((how) => how === "copied" && toast("Link copied. Send it to a friend."), sorry)),
      button("Menu", menu, "quiet"),
    ),
    list,
  );
  hud(null);
  if (won) sounds.play("win");
  const top = await topScores(board).catch((): Score[] => []);
  list.append(...top.slice(0, 6).map((score, n) => h("li", { class: score.id === saved?.id ? "me" : "" }, h("span", {}, String(n + 1)), h("span", {}, score.name), h("span", {}, String(score.points)))));
}

// Playing together.

async function hostLobby() {
  await sounds.start();
  const { Host } = await import("./kit/net");
  const host = await Host.open({ game: "arena", layout: DASH }, player.name).catch(sorry);
  if (!host) return;
  await lobby(host);
}

async function lobby(host: Host) {
  const { COLORS } = await import("./games/arena");
  const people = h("div", { class: "players" });
  const show = () =>
    people.replaceChildren(...[...host.players.values()].map((one, n) => h("span", { style: `background:${COLORS[n % COLORS.length]}` }, one.pad ? `${one.name}, on a phone` : one.name)));
  host.onJoin = (one) => {
    show();
    sounds.play("power");
    toast(`${one.name} is in`);
  };
  host.onLeave = show;
  screen(
    h("h2", {}, "Join at " + location.host),
    h("div", { class: "code-big", "aria-label": `Code ${[...host.code].join(" ")}` }, host.code),
    qr(`${location.origin}/?pad=${host.code}`),
    h("p", {}, "Scan to use a phone as the gamepad, or enter the code in another browser."),
    people,
    h("div", { class: "row" },
      button("Start", () => void round(host), "main"),
      button("Close the game", () => {
        host.close();
        menu();
      }, "quiet"),
    ),
  );
  show();
}

async function round(host: Host) {
  await countdown();
  const game = games.arena;
  const here = newStage(game.stage);
  input.touch(game.touch);
  const result = await game.play(here, Math.floor(Math.random() * 2e9), host);
  input.touch();
  podium(result.table ?? [], button("Another round", () => void round(host), "main"), button("Back to the lobby", () => void lobby(host)));
}

function podium(table: { name: string; color: string; points: number }[], ...next: HTMLElement[]) {
  hud(null);
  sounds.silence();
  sounds.play("win");
  screen(
    h("h1", {}, table.length ? `${table[0].name} wins` : "Good game"),
    h("ol", { class: "scores" }, ...table.map((row, n) =>
      h("li", {}, h("span", { style: `color:${row.color}` }, String(n + 1)), h("span", {}, row.name), h("span", {}, String(row.points))))),
    h("div", { class: "row" }, ...next),
  );
}

function joinScreen(code = "", pad = false) {
  const field = h("input", { class: "text code", type: "text", maxLength: 4, value: code, "aria-label": "Game code", autocomplete: "off", autocapitalize: "characters", spellcheck: false });
  const go = () => void join(field.value, pad);
  field.addEventListener("keydown", (event) => event.key === "Enter" && go());
  screen(
    h("h1", {}, pad ? "Your gamepad" : "Join a game"),
    field,
    nameField(),
    h("div", { class: "row" }, button("Join", go, "main"), button("Menu", menu, "quiet")),
    h("p", {}, "Players connect directly to each other, so they can see each other's internet address."),
  );
  if (!code) field.focus();
}

async function join(code: string, pad: boolean) {
  await sounds.start();
  screen(h("h1", {}, "Connecting"), h("p", {}, "Asking the host to let you in."));
  const { Guest } = await import("./kit/net");
  const guest = await Guest.join(code, player.name, pad).catch((error) => {
    sorry(error);
    joinScreen(code, pad);
    return null;
  });
  if (!guest) return;
  if (pad) gamepad(guest);
  else waiting(guest);
}

/** Where everyone goes when the host is gone. */
const goodbye = (why: string) => {
  toast(why);
  menu();
};

function gamepad(guest: Guest) {
  guest.onEnd = goodbye;
  closeScreen();
  input.touch({ stick: true, ...guest.layout }, true);
  (document.querySelector("#hud") as HTMLElement).replaceChildren(h("div", { class: "pad-name" }, player.name));
  // Keep the screen awake: a gamepad that sleeps drops its player.
  void navigator.wakeLock?.request("screen").catch(() => undefined);
}

function waiting(guest: Guest) {
  guest.onEnd = goodbye;
  screen(h("h1", {}, "You are in"), h("p", {}, "The host starts the round."), h("div", { class: "row" }, button("Leave", () => {
    guest.close();
    menu();
  }, "quiet")));
  guest.onMessage = async (message) => {
    if (message.t !== "start") return;
    const { joinArena } = await import("./games/arena");
    closeScreen();
    const here = newStage(games.arena.stage);
    input.touch(DASH);
    const result = await joinArena(here, message.seed, guest).catch((error: Error) => goodbye(error.message));
    input.touch();
    if (!result) return;
    waiting(guest);
    const leave = button("Leave", () => {
      guest.close();
      menu();
    }, "quiet");
    podium(result.table, h("p", {}, "Waiting for the next round."), leave);
  };
}

// Where to begin: a phone gamepad, a dare from a friend, or the menu.
async function begin() {
  void player.key;
  const pad = new URLSearchParams(location.search).get("pad");
  if (pad) return joinScreen(pad.slice(0, 4).toUpperCase(), true);
  const id = challengeId();
  const beat = id ? await rival(id).catch(() => null) : null;
  if (!beat || !games[beat.board]) return menu();
  screen(
    h("h2", {}, games[beat.board].title),
    h("p", {}, `${beat.name} scored`),
    h("div", { class: "big" }, String(beat.points)),
    h("p", {}, "Same level. Your turn."),
    h("div", { class: "row" }, button("Beat it", () => void play(beat.board, beat), "main"), button("Menu", menu, "quiet")),
  );
}

void begin();

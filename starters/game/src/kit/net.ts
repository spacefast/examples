// Multiplayer with a join code. The Space introduces the players; the game
// then runs directly between their browsers. The host's browser is the referee.
import { Controls, input, type PadState, type TouchLayout } from "./input";
import { act } from "./online";

/**
 * Servers that tell a browser its public address. Some offices and mobile
 * networks also need a TURN relay, which you pay for: add one here as
 * `{ urls: "turn:…", username, credential }` with a short-lived credential.
 */
export const iceServers: RTCIceServer[] = [
  { urls: ["stun:stun.cloudflare.com:3478", "stun:stun.l.google.com:19302"] },
];

const MAX_PLAYERS = 8;
const JOIN_TIMEOUT = 20_000;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Two channels: `fast` drops what is late, `sure` delivers everything in order. */
type Line = { peer: RTCPeerConnection; fast: RTCDataChannel; sure: RTCDataChannel };

function openLine(): Line {
  const peer = new RTCPeerConnection({ iceServers });
  // Both sides open the same two channels, so nothing depends on who was first.
  return {
    peer,
    fast: peer.createDataChannel("fast", { negotiated: true, id: 0, ordered: false, maxRetransmits: 0 }),
    sure: peer.createDataChannel("sure", { negotiated: true, id: 1 }),
  };
}

/** The whole description with its addresses, so one round trip is enough. */
async function describe(peer: RTCPeerConnection, description: RTCSessionDescriptionInit) {
  await peer.setLocalDescription(description);
  if (peer.iceGatheringState !== "complete") {
    await Promise.race([
      new Promise<void>((done) =>
        peer.addEventListener("icegatheringstatechange", () => peer.iceGatheringState === "complete" && done()),
      ),
      wait(2500),
    ]);
  }
  return JSON.stringify(peer.localDescription);
}

/** A dropped Wi-Fi often comes back in a second or two, so wait before giving a player up. */
function whenLost(peer: RTCPeerConnection, run: () => void) {
  peer.addEventListener("connectionstatechange", () => {
    if (["failed", "closed"].includes(peer.connectionState)) run();
    if (peer.connectionState === "disconnected") setTimeout(() => peer.connectionState !== "connected" && run(), 5000);
  });
}

const opened = (channel: RTCDataChannel) =>
  channel.readyState === "open"
    ? Promise.resolve()
    : new Promise<void>((done) => channel.addEventListener("open", () => done(), { once: true }));

const parse = (event: MessageEvent) => {
  try {
    return JSON.parse(String(event.data).slice(0, 64_000));
  } catch {
    return null;
  }
};

/** One player, as the host sees them. Never trust more than their controls. */
export class Player {
  readonly controls = new Controls();
  name = "Player";
  /** True for a phone used as a gamepad: it shows no game of its own. */
  pad = false;
  line: Line | null = null;
  constructor(readonly id: string) {}

  /** Buzz this player's phone. */
  buzz(milliseconds = 60) {
    this.tell({ t: "buzz", ms: milliseconds });
  }

  tell(message: unknown) {
    if (this.line?.sure.readyState === "open") this.line.sure.send(JSON.stringify(message));
  }
}

export type HostOptions = {
  game: string;
  max?: number;
  /** The buttons a phone gamepad shows. */
  layout?: TouchLayout;
};

export class Host {
  code = "";
  /** Everyone, the host included, in the order they came. */
  readonly players = new Map<string, Player>();
  readonly me = new Player("host");
  onJoin: (player: Player) => void = () => undefined;
  onLeave: (player: Player) => void = () => undefined;
  onMessage: (player: Player, message: unknown) => void = () => undefined;
  #key = "";
  #open = false;
  /** Still connecting: they hold a seat, but nobody sees them yet. */
  readonly #arriving = new Set<string>();
  #answers: { peer: string; answer: string }[] = [];

  private constructor(readonly options: HostOptions) {
    this.players.set("host", this.me);
  }

  static async open(options: HostOptions, name: string) {
    const host = new Host(options);
    host.me.name = name;
    const room = await act<{ code: string; hostKey: string }>("openRoom", { game: options.game });
    host.code = room.code;
    host.#key = room.hostKey;
    host.#open = true;
    void host.#answerTheDoor();
    // Say goodbye when the tab closes, so nobody waits for a game that is gone.
    addEventListener("pagehide", () => host.close(), { once: true });
    return host;
  }

  /** Send the state of the game to every screen. 20 times a second is enough. */
  broadcast(state: unknown) {
    const text = JSON.stringify(state);
    for (const { line, pad } of this.players.values()) {
      // Skip a frame for a slow connection instead of queueing old ones.
      if (line && !pad && line.fast.readyState === "open" && line.fast.bufferedAmount < 32_000) line.fast.send(text);
    }
  }

  /** Send something that must arrive: a round starting, the results. */
  tell(message: unknown) {
    for (const player of this.players.values()) player.tell(message);
  }

  /** Call it first in every step: this browser is a player too. */
  beginStep() {
    this.me.controls.apply(input.state());
  }

  /** Call it last in every step. */
  endStep(seconds: number) {
    for (const player of this.players.values()) player.controls.endStep(seconds);
  }

  close() {
    this.#open = false;
    for (const { line } of this.players.values()) line?.peer.close();
    void act("hostRoom", { code: this.code, hostKey: this.#key, answers: [], close: true }).catch(() => undefined);
  }

  async #answerTheDoor() {
    let quiet = 0;
    while (this.#open) {
      const answers = this.#answers;
      this.#answers = [];
      const { waiting } = await act<{ waiting: { peer: string; offer: string }[] }>("hostRoom", {
        code: this.code, hostKey: this.#key, answers,
      }).catch(() => {
        this.#answers = [...answers, ...this.#answers];
        return { waiting: [] };
      });
      const fresh = waiting.filter(({ peer }) => !this.players.has(peer) && !this.#arriving.has(peer));
      await Promise.all(fresh.map(({ peer, offer }) => this.#welcome(peer, offer).catch(() => undefined)));
      quiet = fresh.length || answers.length ? 0 : quiet + 1;
      // Ask often while people are joining, seldom once the game is going, and
      // hardly at all in a hidden tab.
      if (this.#answers.length === 0) await wait(document.hidden ? 8000 : quiet > 60 ? 5000 : 1300);
    }
  }

  async #welcome(id: string, offer: string) {
    if (this.players.size + this.#arriving.size >= (this.options.max ?? MAX_PLAYERS)) return;
    const line = openLine();
    const player = new Player(id);
    player.line = line;
    this.#arriving.add(id);
    let joined = false;
    let gone = false;
    const leave = () => {
      if (gone) return;
      gone = true;
      this.#arriving.delete(id);
      line.peer.close();
      if (this.players.delete(id)) this.onLeave(player);
    };
    whenLost(line.peer, leave);
    line.sure.addEventListener("close", leave);
    setTimeout(() => !joined && leave(), JOIN_TIMEOUT + 5000);
    const hear = (event: MessageEvent) => {
      const message = parse(event);
      if (!message) return;
      if (message.t === "pad") player.controls.apply(message);
      else if (message.t === "hello" && !joined) {
        joined = true;
        player.name = String(message.name ?? "").replace(/[^\p{L}\p{N} _.-]/gu, "").slice(0, 20) || "Player";
        player.pad = message.pad === true;
        this.#arriving.delete(id);
        this.players.set(id, player);
        player.tell({ t: "welcome", id, game: this.options.game, layout: this.options.layout });
        this.onJoin(player);
      } else if (joined) this.onMessage(player, message);
    };
    line.fast.addEventListener("message", hear);
    line.sure.addEventListener("message", hear);
    await line.peer.setRemoteDescription(JSON.parse(offer));
    this.#answers.push({ peer: id, answer: await describe(line.peer, await line.peer.createAnswer()) });
  }
}

/** A game on someone else's screen, joined with a code. */
export class Guest {
  id = "";
  game = "";
  layout: TouchLayout = {};
  readonly snapshots = new Snapshots();
  onMessage: (message: any) => void = () => undefined;
  onEnd: (why: string) => void = () => undefined;
  #line!: Line;
  #sent = "";
  #timer = 0;

  static async join(code: string, name: string, pad = false) {
    const guest = new Guest();
    const line = openLine();
    guest.#line = line;
    const peer = crypto.randomUUID();
    const offer = await describe(line.peer, await line.peer.createOffer());
    await act("knock", { code: code.trim().toUpperCase(), peer, offer });
    const until = Date.now() + JOIN_TIMEOUT;
    let answer: string | null = null;
    while (!answer && Date.now() < until) {
      await wait(900);
      ({ answer } = await act<{ answer: string | null }>("awaitAnswer", { peer }).catch(() => ({ answer: null })));
    }
    if (!answer) throw new Error("The host did not answer. Is the game still open on their screen?");
    await line.peer.setRemoteDescription(JSON.parse(answer));
    const welcomed = new Promise<void>((done) => {
      line.sure.addEventListener("message", (event) => {
        const message = parse(event);
        if (message?.t === "welcome") {
          Object.assign(guest, { id: message.id, game: message.game, layout: message.layout ?? {} });
          done();
        } else if (message?.t === "buzz") navigator.vibrate?.(Math.min(400, Number(message.ms) || 0));
        else if (message) guest.onMessage(message);
      });
    });
    line.fast.addEventListener("message", (event) => {
      const state = parse(event);
      if (state) guest.snapshots.add(state);
    });
    const connected = await Promise.race([
      Promise.all([opened(line.fast), opened(line.sure)]).then(() => true),
      wait(12_000).then(() => false),
    ]);
    if (!connected) {
      line.peer.close();
      throw new Error("These two networks do not allow a direct connection. Join the same Wi-Fi and try again.");
    }
    line.sure.send(JSON.stringify({ t: "hello", name, pad }));
    await welcomed;
    let over = false;
    const end = () => {
      if (over) return;
      over = true;
      clearInterval(guest.#timer);
      guest.onEnd("The host left the game.");
    };
    line.sure.addEventListener("close", end);
    whenLost(line.peer, end);
    addEventListener("pagehide", () => guest.close(), { once: true });
    // The stick can lose a packet; a button cannot, so changes also go the sure way.
    guest.#timer = window.setInterval(() => guest.#sendControls(), 1000 / 30);
    return guest;
  }

  tell(message: unknown) {
    if (this.#line.sure.readyState === "open") this.#line.sure.send(JSON.stringify(message));
  }

  close() {
    clearInterval(this.#timer);
    this.#line.peer.close();
  }

  #sendControls() {
    input.poll();
    const state: PadState = input.state();
    const held = state.held.join();
    const channel = held === this.#sent ? this.#line.fast : this.#line.sure;
    this.#sent = held;
    if (channel.readyState === "open") channel.send(JSON.stringify({ t: "pad", ...state }));
  }
}

/**
 * The host's states, played back a moment late so movement is smooth between
 * them. `view()` gives the two around now and how far along you are.
 */
export class Snapshots<T = any> {
  #list: { at: number; state: T }[] = [];
  constructor(readonly delay = 110) {}
  add(state: T) {
    this.#list.push({ at: performance.now(), state });
    if (this.#list.length > 40) this.#list.shift();
  }
  get latest(): T | null {
    return this.#list.at(-1)?.state ?? null;
  }
  view(): { from: T; to: T; t: number } | null {
    const now = performance.now() - this.delay;
    const next = this.#list.findIndex((item) => item.at > now);
    if (next > 0) {
      const [a, b] = [this.#list[next - 1], this.#list[next]];
      return { from: a.state, to: b.state, t: (now - a.at) / Math.max(1, b.at - a.at) };
    }
    const last = next === 0 ? this.#list[0] : this.#list.at(-1);
    return last ? { from: last.state, to: last.state, t: 1 } : null;
  }
}

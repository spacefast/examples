// One set of controls for keyboard, mouse, gamepad, touch and phone gamepads.
// The game asks for actions ("jump"), never for keys.

export type Vec = { x: number; y: number };

/** What a phone or another player sends: the stick and which actions are down. */
export type PadState = { x: number; y: number; held: string[] };

/** One player's controls. `input` is this browser's; every remote player has their own. */
export class Controls {
  /** The stick, from -1 to 1. Up is positive. Never longer than 1. */
  readonly move: Vec = { x: 0, y: 0 };
  #held = new Set<string>();
  #pressed = new Set<string>();
  #released = new Set<string>();
  #since = new Map<string, number>();

  /** Is the action down now? */
  held(action: string) {
    return this.#held.has(action);
  }

  /** Did it go down in this step? */
  pressed(action: string) {
    return this.#pressed.has(action);
  }

  /** Did it come up in this step? Use it to cut a jump short. */
  released(action: string) {
    return this.#released.has(action);
  }

  /**
   * Was it pressed in the last moment and not used yet? A jump pressed just
   * before landing still counts. Reading `true` uses the press up.
   */
  buffered(action: string, seconds = 0.12) {
    if ((this.#since.get(action) ?? Infinity) > seconds) return false;
    this.#since.delete(action);
    return true;
  }

  set(action: string, down: boolean) {
    if (down === this.#held.has(action)) return;
    if (down) {
      this.#held.add(action);
      this.#pressed.add(action);
      this.#since.set(action, 0);
    } else {
      this.#held.delete(action);
      this.#released.add(action);
    }
  }

  steer(x: number, y: number) {
    const long = Math.hypot(x, y);
    this.move.x = long > 1 ? x / long : x;
    this.move.y = long > 1 ? y / long : y;
  }

  /** Take the state a phone or a remote browser sent. */
  apply(state: PadState) {
    this.steer(Number(state.x) || 0, Number(state.y) || 0);
    const down = new Set(Array.isArray(state.held) ? state.held.slice(0, 16).map(String) : []);
    for (const action of new Set([...this.#held, ...down])) this.set(action, down.has(action));
  }

  state(): PadState {
    const round = (n: number) => Math.round(n * 100) / 100;
    return { x: round(this.move.x), y: round(this.move.y), held: [...this.#held] };
  }

  /** The stage calls this after every step for `input`. Call it yourself for remote players. */
  endStep(seconds: number) {
    this.#pressed.clear();
    this.#released.clear();
    for (const [action, age] of this.#since) this.#since.set(action, age + seconds);
  }
}

export type TouchLayout = {
  stick?: boolean;
  /** On-screen buttons, bottom right, the first one largest. */
  buttons?: { action: string; label: string }[];
};

const DEAD_ZONE = 0.18;

class LocalInput extends Controls {
  /** The mouse or finger: x and y from -1 to 1, up positive. */
  readonly pointer = { x: 0, y: 0, down: false, touch: false };
  /** Where the mouse or finger went down, only in the step it did. */
  press: Vec | null = null;
  /** How far the view was dragged since the last step, in pixels. */
  readonly look: Vec = { x: 0, y: 0 };
  /** Keys (`event.code`), gamepad buttons (`pad0`) and the mouse (`mouse0`) for each action. */
  bindings: Record<string, string[]> = {
    jump: ["Space", "pad0"],
    fire: ["mouse0", "KeyJ", "Enter", "pad7", "pad2"],
    dash: ["ShiftLeft", "ShiftRight", "KeyK", "pad1", "pad5"],
    pause: ["Escape", "KeyP", "pad9"],
  };
  #keys = new Set<string>();
  // Everything that went down since the last look. A quick tap can start and
  // end between two frames, and a slow phone would lose it.
  #taps = new Set<string>();
  #touchStick: Vec = { x: 0, y: 0 };
  #touchHeld = new Set<string>();
  #layer: HTMLElement | null = null;
  #ready = false;

  /** Start listening. `canvas` takes the mouse and touches. */
  listen(canvas: HTMLElement) {
    this.#watchCanvas(canvas);
    if (this.#ready) return;
    this.#ready = true;
    const typing = (event: Event) => (event.target as HTMLElement)?.matches?.("input, textarea, select");
    addEventListener("keydown", (event) => {
      if (typing(event) || event.metaKey || event.ctrlKey || event.altKey) return;
      if (/^(Arrow|Space)/.test(event.code) && !(event.target as HTMLElement)?.closest?.("button, a")) event.preventDefault();
      this.#hold(event.code);
    });
    addEventListener("keyup", (event) => this.#keys.delete(event.code));
    // A key held while the window loses focus never sends its keyup.
    addEventListener("blur", () => this.#keys.clear());
  }

  #hold(key: string) {
    if (!this.#keys.has(key)) this.#taps.add(key);
    this.#keys.add(key);
  }

  #watchCanvas(canvas: HTMLElement) {
    canvas.addEventListener("contextmenu", (event) => event.preventDefault());
    canvas.addEventListener("pointerdown", (event) => {
      this.#point(event);
      this.pointer.down = true;
      this.press = { x: this.pointer.x, y: this.pointer.y };
      if (event.pointerType === "mouse") this.#hold(`mouse${event.button}`);
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener("pointermove", (event) => {
      this.#point(event);
      if (this.pointer.down) {
        this.look.x += event.movementX;
        this.look.y += event.movementY;
      }
    });
    const up = (event: PointerEvent) => {
      this.pointer.down = false;
      this.#keys.delete(`mouse${event.button}`);
    };
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
  }

  /** The stage calls this before the steps of a frame. */
  poll() {
    let x = 0;
    let y = 0;
    const down = new Set([...this.#keys, ...this.#taps]);
    if (down.has("KeyA") || down.has("ArrowLeft")) x -= 1;
    if (down.has("KeyD") || down.has("ArrowRight")) x += 1;
    if (down.has("KeyS") || down.has("ArrowDown")) y -= 1;
    if (down.has("KeyW") || down.has("ArrowUp")) y += 1;
    x += this.#touchStick.x;
    y += this.#touchStick.y;
    for (const pad of navigator.getGamepads?.() ?? []) {
      if (!pad) continue;
      const [px = 0, py = 0] = pad.axes;
      if (Math.hypot(px, py) > DEAD_ZONE) {
        x += px;
        y -= py;
      }
      pad.buttons.forEach((button, n) => button.pressed && down.add(`pad${n}`));
      if (pad.buttons[14]?.pressed) x -= 1;
      if (pad.buttons[15]?.pressed) x += 1;
      if (pad.buttons[13]?.pressed) y -= 1;
      if (pad.buttons[12]?.pressed) y += 1;
    }
    this.steer(x, y);
    for (const [action, keys] of Object.entries(this.bindings)) {
      this.set(action, this.#touchHeld.has(action) || down.has(`touch:${action}`) || keys.some((key) => down.has(key)));
    }
    this.#taps.clear();
  }

  /** Show a stick and buttons on touch screens. Call it with nothing to remove them. */
  touch(layout?: TouchLayout, always = false) {
    this.#layer?.remove();
    this.#layer = null;
    this.#touchHeld.clear();
    this.#touchStick = { x: 0, y: 0 };
    if (!layout || (!always && !matchMedia("(pointer: coarse)").matches)) return;
    const layer = document.createElement("div");
    layer.className = "kit-touch";
    if (layout.stick) layer.append(this.#stick());
    const buttons = document.createElement("div");
    buttons.className = "kit-buttons";
    for (const { action, label } of layout.buttons ?? []) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      const set = (down: boolean) => (event: Event) => {
        event.preventDefault();
        if (down) {
          this.#touchHeld.add(action);
          this.#taps.add(`touch:${action}`);
          navigator.vibrate?.(8);
        } else this.#touchHeld.delete(action);
        button.classList.toggle("is-down", down);
      };
      button.addEventListener("pointerdown", set(true));
      for (const end of ["pointerup", "pointercancel", "pointerleave"]) button.addEventListener(end, set(false));
      buttons.append(button);
    }
    layer.append(buttons);
    document.body.append(layer);
    this.#layer = layer;
  }

  // The stick appears under the thumb, wherever it lands on the left half.
  #stick() {
    const zone = document.createElement("div");
    zone.className = "kit-stick";
    const knob = document.createElement("i");
    const base = document.createElement("b");
    base.append(knob);
    zone.append(base);
    const reach = 52;
    let from: Vec | null = null;
    let finger = -1;
    zone.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      zone.setPointerCapture(event.pointerId);
      finger = event.pointerId;
      from = { x: event.clientX, y: event.clientY };
      const box = zone.getBoundingClientRect();
      base.style.left = `${from.x - box.left}px`;
      base.style.top = `${from.y - box.top}px`;
      zone.classList.add("is-down");
    });
    zone.addEventListener("pointermove", (event) => {
      if (!from || event.pointerId !== finger) return;
      const dx = event.clientX - from.x;
      const dy = event.clientY - from.y;
      const long = Math.max(reach, Math.hypot(dx, dy));
      this.#touchStick = { x: dx / long, y: -dy / long };
      knob.style.translate = `${(dx / long) * reach}px ${(dy / long) * reach}px`;
    });
    const end = (event: PointerEvent) => {
      if (event.pointerId !== finger) return;
      from = null;
      this.#touchStick = { x: 0, y: 0 };
      knob.style.translate = "0 0";
      zone.classList.remove("is-down");
    };
    zone.addEventListener("pointerup", end);
    zone.addEventListener("pointercancel", end);
    return zone;
  }

  override endStep(seconds: number) {
    super.endStep(seconds);
    this.look.x = this.look.y = 0;
    this.press = null;
  }

  #point(event: PointerEvent) {
    this.pointer.x = (event.clientX / innerWidth) * 2 - 1;
    this.pointer.y = 1 - (event.clientY / innerHeight) * 2;
    this.pointer.touch = event.pointerType !== "mouse";
  }
}

export const input = new LocalInput();

/** Buzz the phone or the gamepad, for a hit the player should feel. */
export function rumble(strength = 0.5, milliseconds = 90) {
  navigator.vibrate?.(milliseconds * strength);
  for (const pad of navigator.getGamepads?.() ?? []) {
    void pad?.vibrationActuator
      ?.playEffect("dual-rumble", { duration: milliseconds, strongMagnitude: strength, weakMagnitude: strength })
      .catch(() => undefined);
  }
}

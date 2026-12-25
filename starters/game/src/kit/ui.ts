// Screens around the game: title, lobby, results, and the numbers on top.
// Plain HTML, so text stays sharp and works with a keyboard and a screen reader.
import { renderSVG } from "uqr";

import { ease } from "./stage";
import { sounds } from "./sound";

type Child = Node | string | null | false | undefined;

/** `h("p", { class: "note" }, "Hello")`. Text is always text, never HTML. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...children: Child[]) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (name === "class") node.className = String(value);
    else if (name === "style") node.setAttribute("style", String(value));
    else if (name.startsWith("on") && typeof value === "function") node.addEventListener(name.slice(2), value as EventListener);
    else if (name in node) (node as unknown as Record<string, unknown>)[name] = value;
    else node.setAttribute(name, String(value));
  }
  node.append(...children.filter((child): child is Node | string => Boolean(child)));
  return node;
}

export function button(label: Child, press: () => void, kind = "") {
  return h("button", {
    type: "button",
    class: kind,
    onclick: () => {
      sounds.play("click");
      press();
    },
  }, label);
}

const root = () => document.querySelector("#ui") as HTMLElement;
let padTimer = 0;

/** Show a screen over the game. Arrow keys and a gamepad move between its buttons. */
export function screen(...children: Child[]) {
  const card = h("div", { class: "card" }, ...children);
  root().replaceChildren(card);
  card.querySelector<HTMLElement>(".main")?.focus({ preventScroll: true });
  clearInterval(padTimer);
  let held = true;
  padTimer = window.setInterval(() => {
    const pad = navigator.getGamepads?.().find((item) => item !== null);
    if (!pad) return;
    const way = Number(pad.buttons[13]?.pressed || pad.buttons[15]?.pressed || pad.axes[1] > 0.6) -
      Number(pad.buttons[12]?.pressed || pad.buttons[14]?.pressed || pad.axes[1] < -0.6);
    const press = pad.buttons[0]?.pressed;
    if (!held && press) (document.activeElement as HTMLElement | null)?.click();
    else if (!held && way) step(way);
    held = Boolean(way || press);
  }, 60);
  return card;
}

function step(way: number) {
  const items = [...root().querySelectorAll<HTMLElement>("button, input")];
  const at = items.indexOf(document.activeElement as HTMLElement);
  items[(at + way + items.length) % items.length]?.focus();
}

addEventListener("keydown", (event) => {
  if (!root()?.firstChild || (event.target as HTMLElement)?.matches?.("input")) return;
  if (["ArrowDown", "ArrowRight"].includes(event.code)) step(1);
  if (["ArrowUp", "ArrowLeft"].includes(event.code)) step(-1);
});

export function closeScreen() {
  clearInterval(padTimer);
  root().replaceChildren();
}

/** The numbers over the game: `hud({ Score: 120, Time: "0:42" })`. A value that grows pops. */
export function hud(values: Record<string, string | number> | null) {
  const layer = document.querySelector("#hud") as HTMLElement;
  if (!values) return layer.replaceChildren();
  const names = Object.keys(values);
  if (layer.children.length !== names.length || [...layer.children].some((item, n) => item.firstChild?.textContent !== names[n])) {
    layer.replaceChildren(...names.map((name) => h("div", {}, h("small", {}, name), h("b", {}, ""))));
  }
  names.forEach((name, n) => {
    const number = layer.children[n].lastChild as HTMLElement;
    const text = String(values[name]);
    if (number.textContent === text) return;
    const grew = typeof values[name] === "number" && Number(number.textContent) < (values[name] as number);
    number.textContent = text;
    if (!grew) return;
    number.classList.remove("bump");
    void number.offsetWidth;
    number.classList.add("bump");
  });
}

export function toast(text: string, seconds = 2.6) {
  document.querySelector(".kit-toast")?.remove();
  const note = h("div", { class: "kit-toast", role: "status" }, text);
  document.body.append(note);
  setTimeout(() => note.remove(), seconds * 1000);
}

/** A number that counts up to its value, with a rising tick. */
export function countUp(to: number, seconds = 1.1) {
  const node = h("div", { class: "big", "aria-label": String(to) }, "0");
  const start = performance.now();
  let shown = 0;
  const run = (now: number) => {
    const t = Math.min(1, (now - start) / 1000 / seconds);
    const value = Math.round(to * ease.out(t));
    if (value !== shown) sounds.play("click", { pitch: 0.8 + t, volume: 0.4, vary: 0 });
    shown = value;
    node.textContent = String(value);
    if (t < 1 && node.isConnected) requestAnimationFrame(run);
    else node.textContent = String(to);
  };
  requestAnimationFrame(() => requestAnimationFrame(run));
  return node;
}

/** A code to scan. Dark on white with a margin, or phones cannot read it. */
export function qr(text: string) {
  const box = h("div", { class: "qr", role: "img", "aria-label": `QR code for ${text}` });
  box.innerHTML = renderSVG(text, { border: 1 });
  return box;
}

/** 3, 2, 1, with a sound on each. */
export async function countdown(from = 3) {
  for (let n = from; n > 0; n -= 1) {
    root().replaceChildren(h("div", { class: "card" }, h("div", { class: "big" }, String(n))));
    sounds.play("click", { pitch: 0.8, volume: 1.4, vary: 0 });
    await new Promise((done) => setTimeout(done, 620));
  }
  sounds.play("power");
  closeScreen();
}

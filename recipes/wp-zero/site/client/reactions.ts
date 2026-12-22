// Brings the reaction bar on an article to life. The page is readable without it.
import { createClient } from "spacepress/client";
import { SCHEMA } from "./_generated/schema";
import type { Actions, Collections } from "./_generated/types";

type Tally = Actions["articleReactions"]["output"][number];

const unreachable = "Could not save reaction. Check your connection and try again.";

// The public pulses table holds one changing stamp per article and no reader data.
const space = createClient<{ collections: Pick<Collections, "pulses"> }>(SCHEMA, {
  realtime: { pollMs: { min: 2000, max: 5000 } },
});

// A random key stands in for an account. Only this browser and the server ever see it.
let readerKey = "";
function reader() {
  if (readerKey) return readerKey;
  try {
    readerKey = localStorage.getItem("broadsheet:reader") ?? crypto.randomUUID();
    localStorage.setItem("broadsheet:reader", readerKey);
  } catch {
    // Without storage the key lasts until the page is closed.
    readerKey ||= crypto.randomUUID();
  }
  return readerKey;
}

async function call<Name extends "articleReactions" | "react">(
  name: Name,
  input: Omit<Actions[Name]["input"], "reader">,
): Promise<Actions[Name]["output"]> {
  const response = await fetch(`/wp-json/spacepress/v1/actions/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, reader: reader() }),
    signal: AbortSignal.timeout(15000),
  }).catch(() => {
    throw new Error(unreachable);
  });
  if (response.status === 429) throw new Error("Too many reactions at once. Wait a minute and try again.");
  if (!response.ok) throw new Error(unreachable);
  return (await response.json()).data;
}

// Every reaction is stamped on the cover, up to a few of each so the photo stays visible.
const layers = [...document.querySelectorAll<HTMLElement>("[data-stamps]")];
const stampLimit = 6;

/** Spreads numbers evenly between 0 and 1, the same way on every screen. */
function spread(index: number, base: number) {
  let [result, part] = [0, 1];
  for (let rest = index; rest > 0; rest = Math.floor(rest / base)) {
    part /= base;
    result += part * (rest % base);
  }
  return result;
}

function stamp(tallies: Tally[], emoji: Map<string | undefined, string | undefined>, settled: boolean) {
  for (const layer of layers) {
    const wanted = new Set<string>();
    tallies.forEach(({ name, count }, kind) => {
      for (let i = 0; i < Math.min(count, stampLimit); i += 1) {
        const key = `${name}-${i}`;
        wanted.add(key);
        if (layer.querySelector(`[data-stamp="${key}"]`)) continue;
        const place = i * tallies.length + kind + 1;
        const mark = document.createElement("span");
        mark.dataset.stamp = key;
        mark.className = settled ? "stamp stamp--new" : "stamp";
        mark.textContent = emoji.get(name) ?? "";
        mark.style.left = `${spread(place, 2) * 100}%`;
        mark.style.top = `${spread(place, 3) * 100}%`;
        mark.style.rotate = `${((place * 47) % 60) - 30}deg`;
        layer.append(mark);
      }
    });
    for (const mark of layer.querySelectorAll<HTMLElement>("[data-stamp]")) {
      if (!wanted.has(mark.dataset.stamp ?? "")) mark.remove();
    }
  }
}

function mount(bar: HTMLElement, article: string) {
  const buttons = [...bar.querySelectorAll<HTMLButtonElement>("[data-reaction]")];
  const status = bar.querySelector<HTMLElement>("[data-status]");
  const emoji = new Map(buttons.map((button) => [button.dataset.reaction, button.dataset.emoji]));
  const saving = new Set<string>();
  let tallies: Tally[] = [];
  let problem = "";
  let offline = false;
  let settled = false;

  function summary() {
    if (problem) return problem;
    if (offline) return "Could not load reactions. Retrying.";
    const total = tallies.reduce((sum, tally) => sum + tally.count, 0);
    if (total === 0) return "No reactions yet.";
    const mine = buttons
      .filter((button) => button.getAttribute("aria-pressed") === "true")
      .map((button) => button.dataset.emoji)
      .join(" ");
    return `${total} ${total === 1 ? "reaction" : "reactions"}${mine ? `, yours: ${mine}` : ""}`;
  }

  function show() {
    for (const button of buttons) {
      const tally = tallies.find((entry) => entry.name === button.dataset.reaction);
      if (!tally) continue;
      button.disabled = false;
      button.setAttribute("aria-pressed", String(tally.mine));
      button.setAttribute("aria-label", `${button.title}, ${tally.count} so far`);
      button.setAttribute("aria-busy", String(saving.has(tally.name)));
      const count = button.querySelector("[data-count]");
      if (count) count.textContent = String(tally.count);
    }
    stamp(tallies, emoji, settled);
    settled ||= tallies.length > 0;
    // Rewriting the same words would make screen readers repeat them.
    const text = summary();
    if (status && status.textContent !== text) status.textContent = text;
  }

  let reading: Promise<void> | undefined;
  let again = false;
  let retry: ReturnType<typeof setTimeout> | undefined;

  async function read() {
    do {
      again = false;
      clearTimeout(retry);
      try {
        tallies = await call("articleReactions", { article });
        // The subscription backs off after errors. Wake it once the server answers.
        if (offline) space.cache.invalidate();
        offline = false;
      } catch {
        offline = true;
        retry = setTimeout(() => void refresh(), 5000);
      }
      show();
    } while (again);
  }

  /** Resolves after a read that started no earlier than this call. */
  function refresh() {
    again = true;
    reading ??= read().finally(() => {
      reading = undefined;
    });
    return reading;
  }

  async function press(name: string) {
    const held = tallies.find((tally) => tally.name === name);
    if (!held || saving.has(name)) return;
    const on = !held.mine;
    saving.add(name);
    problem = "";
    show();
    try {
      await call("react", { article, name, on });
    } catch (error) {
      problem = error instanceof Error ? error.message : unreachable;
    }
    // A lost response may still have been saved, so the stored state decides.
    await refresh();
    if (tallies.find((tally) => tally.name === name)?.mine === on) problem = "";
    saving.delete(name);
    show();
  }

  for (const button of buttons) {
    button.addEventListener("click", () => void press(button.dataset.reaction ?? ""));
  }
  space.pulses
    .list({ where: { article } })
    .subscribe(() => void refresh(), () => void refresh());
}

const bar = document.querySelector<HTMLElement>("[data-article]");
if (bar?.dataset.article) mount(bar, bar.dataset.article);

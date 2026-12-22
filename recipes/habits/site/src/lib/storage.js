import { seedState } from "./seed.js";

const KEY = "tally.v1";

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const seeded = seedState();
      saveState(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    // Light migration / defaults guard.
    return {
      title: parsed.title || "My habits",
      weekStart: parsed.weekStart ?? 1,
      theme: parsed.theme || "light",
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
    };
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: the app still works for this visit */
  }
}

export function resetState() {
  localStorage.removeItem(KEY);
}

import { dates } from '../data/wedding';

// The date this page is about. A page left open can outlive it, so every script reads it from
// here, and the form checks it again before sending.
export let when = dates();
const watchers: (() => void)[] = [];
export const onMove = (watcher: () => void) => watchers.push(watcher);

// Moves the open page on after the reply deadline or the event. Returns whether it moved.
export function checkDate() {
  const now = dates();
  const moved = now.day !== when.day || now.over !== when.over;
  when = now;
  if (moved) watchers.forEach((watcher) => watcher());
  return moved;
}

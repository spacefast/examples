import assert from "node:assert/strict";
import test from "node:test";
import { report } from "../src/energy.ts";

const rows = [
  { depot: "Elm", date: "2026-03-03", generation: 3, demand: 9 },
  { depot: "Oak", date: "2026-03-02", generation: 8, demand: 6 },
  { depot: "Oak", date: "2026-03-03", generation: 6, demand: 3 },
];

test("combines depots by date and orders balances from highest to lowest", () => {
  const view = report(rows, new URLSearchParams("depot=Missing&days=0&sort=unknown"));
  assert.equal(view.period, 30);
  assert.equal(view.balance, -1);
  assert.deepEqual(
    view.daily.map((row) => row.balance),
    [2, -3],
  );
  assert.deepEqual(
    view.sites.map((row) => row.depot),
    ["Oak", "Elm"],
  );
});

test("uses the network date window even when a depot has no recent readings", () => {
  const week = Array.from({ length: 7 }, (_, i) => ({
    ...rows[1],
    date: "2026-03-" + (10 + i),
  }));
  const view = report([...rows, ...week], new URLSearchParams("days=7&depot=Elm"));
  assert.deepEqual(view.daily, []);
  assert.equal(view.balance, 0);
});

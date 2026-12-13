import test from "node:test";
import assert from "node:assert/strict";
import { advance, observe, prepare, results } from "../src/flight.js";

const samples = [
  { name: "Hill", pours: 2 },
  { name: "Hill", pours: 1 },
];

test("cup codes survive reload, locking precedes reveal, and duplicate labels stay separate", () => {
  const key = prepare(samples);
  assert.equal(new Set(key.cups.map((cup) => cup.code)).size, 3);
  let flight = JSON.parse(JSON.stringify(advance(key)));
  assert.deepEqual(flight.cups, key.cups);
  const [first, second] = flight.cups.filter((cup) => cup.sample === 0);
  const last = flight.cups.find((cup) => cup.sample === 1);
  flight = observe(flight, first.code, { score: 0, notes: "Smoky" });
  flight = observe(flight, second.code, { score: 4 });
  assert.throws(() => advance(flight), /Score or skip/);
  const locked = advance(observe(flight, last.code, { score: "skip" }));
  assert.throws(() => observe(locked, first.code, { score: 5 }), /closed/);
  assert.throws(() => results(locked), /Reveal/);
  const [hill, other] = results(advance(locked));
  assert.equal(hill.mean, 2);
  assert.equal(hill.count, 2);
  assert.equal(hill.cups[0].notes, "Smoky");
  assert.equal(other.mean, null);
  assert.equal(other.count, 0);
});

test("reject invalid scores and prevent changes before tasting", () => {
  const key = prepare(samples);
  const { code } = key.cups[0];
  assert.throws(() => observe(key, code, { notes: "Mint" }), /closed/);
  for (const score of [-1, 0.5, 6, "1"]) {
    assert.throws(() => observe(advance(key), code, { score }), /whole number/);
  }
});

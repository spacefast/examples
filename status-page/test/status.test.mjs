import test from "node:test";
import assert from "node:assert/strict";
import { examples, snapshot } from "../sp/status.ts";

test("the newest report for each service wins and old incidents stay in history", () => {
  assert.deepEqual(snapshot(examples), {
    overall: "Degraded",
    components: [
      { service: "Playback", condition: "Operational" },
      { service: "Search", condition: "Degraded" },
      { service: "Library", condition: "Operational" },
    ],
  });
  const recovery = { ...examples[0], condition: "Operational" };
  assert.equal(snapshot([recovery, ...examples]).overall, "Operational");
  assert.equal(snapshot([{ ...recovery, condition: "Outage" }, ...examples]).overall, "Outage");
});

test("incomplete coverage never implies every service is healthy", () => {
  const playback = examples.find((item) => item.service === "Playback");
  assert.equal(snapshot([playback]).overall, "Unreported");
  assert.equal(snapshot([examples[0], playback]).overall, "Degraded");
  assert.equal(snapshot([]).overall, "Unreported");
});

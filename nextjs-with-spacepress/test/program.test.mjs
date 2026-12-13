import assert from "node:assert/strict";
import test from "node:test";
import { standings } from "../app/program.ts";

test("the first ballot breaks an empty tally, equal leaders share first place", () => {
  assert.deepEqual(standings({ dunes: 0, lunar: 0, pool: 0 }).leaders, []);
  const first = standings({ dunes: 0, lunar: 1, pool: 0 });
  assert.equal(first.total, 1);
  assert.deepEqual(
    first.leaders.map((film) => film.id),
    ["lunar"],
  );

  const tie = standings({ dunes: 1, lunar: 3, pool: 3 });
  assert.equal(tie.total, 7);
  assert.deepEqual(
    tie.rows.map((film) => film.votes),
    [3, 3, 1],
  );
  assert.deepEqual(
    tie.leaders.map((film) => film.id),
    ["lunar", "pool"],
  );
});

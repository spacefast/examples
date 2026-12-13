import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "spacepress/client";
import { SCHEMA } from "../sp/_generated/client/schema.ts";

const club = createClient(SCHEMA, {
  url: `http://localhost:${Number(process.env.PORT ?? 4173)}/wp-json`,
});

test("changing a ballot moves the vote and retrying leaves the tally unchanged", async () => {
  const { results, vote } = club.actions;
  const before = await results();
  const ballot = crypto.randomUUID();
  await assert.rejects(vote({ film: "absent", ballot }), { status: 422 });
  assert.deepEqual(await results(), before);

  await vote({ film: "dunes", ballot });
  assert.deepEqual(await results(), { ...before, dunes: before.dunes + 1 });
  await vote({ film: "pool", ballot });
  await vote({ film: "pool", ballot });
  assert.deepEqual(await results(), { ...before, pool: before.pool + 1 });
});

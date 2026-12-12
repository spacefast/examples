import assert from "node:assert/strict";
import test from "node:test";

const origin = new URL(`http://localhost:${Number(process.env.PORT ?? 4173)}`);

function request(path, options) {
  return fetch(new URL(path, origin), { ...options, redirect: "error" });
}

function report(slug, tide) {
  return request("/wp-json/spacepress/v1/actions/reportTide", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug, tide }),
  });
}

async function totals(slug) {
  const page = await request(`/posts/${slug}/`);
  assert.equal(page.status, 200);
  const counts = (await page.text()).match(
    /Low tide <strong>(\d+)<\/strong> \/ High tide <strong>(\d+)<\/strong>/,
  );
  assert.ok(counts, "the article should display both tide totals");
  return { low: Number(counts[1]), high: Number(counts[2]) };
}

test("the index and JSON feed point to the same walks", async () => {
  const response = await request("/api/notes");
  assert.equal(response.status, 200);
  const { walks } = await response.json();
  assert.deepEqual(
    walks.map((walk) => walk.slug),
    ["the-useful-edge", "under-the-bridge"],
  );

  const index = await (await request("/")).text();
  for (const walk of walks) {
    assert.ok(index.includes(`href="/posts/${walk.slug}/">${walk.title}</a>`));
  }
  const missing = await request("/posts/no-such-walk/");
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /Browse all walks/);
});

test("a report changes one tide total on one walk", async () => {
  const west = "the-useful-edge";
  const ferry = "under-the-bridge";
  const before = await totals(west);
  const other = await totals(ferry);

  const invalid = await report(west, "spring");
  assert.equal(invalid.status, 422);
  assert.equal((await invalid.json()).pointer, "/tide");
  const missing = await report("no-such-walk", "low");
  assert.equal(missing.status, 404);

  const saved = await report(west, "low");
  assert.equal(saved.status, 200);
  assert.deepEqual(await totals(west), { ...before, low: before.low + 1 });
  assert.deepEqual(await totals(ferry), other);
});

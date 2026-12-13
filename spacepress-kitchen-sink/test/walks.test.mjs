import assert from "node:assert/strict";
import test from "node:test";

const origin = new URL(`http://localhost:${Number(process.env.PORT ?? 4173)}`);

function request(path, options) {
  return fetch(new URL(path, origin), { ...options, redirect: "error" });
}

function report(slug, tide, submissionId) {
  return request("/wp-json/spacepress/v1/actions/reportTide", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug, tide, submissionId }),
  });
}

async function visit(slug) {
  const page = await request(`/posts/${slug}/`);
  assert.equal(page.status, 200);
  assert.match(page.headers.get("cache-control"), /no-store/);
  const html = await page.text();
  const submissionId = html.match(/name="submissionId" value="([^"]+)"/)?.[1];
  assert.ok(submissionId, "each report form needs a submission ID");
  const counts = html.match(
    /Low tide <strong>(\d+)<\/strong> \/ High tide <strong>(\d+)<\/strong>/,
  );
  assert.ok(counts, "the article should display both tide totals");
  return { submissionId, totals: { low: Number(counts[1]), high: Number(counts[2]) } };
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

test("a retry counts once and a later visit can report the same tide", async () => {
  const west = "the-useful-edge";
  const ferry = "under-the-bridge";
  const { submissionId, totals: before } = await visit(west);
  const other = await visit(ferry);

  const invalid = await report(west, "spring", submissionId);
  assert.equal(invalid.status, 422);
  assert.equal((await invalid.json()).pointer, "/tide");
  const missing = await report("no-such-walk", "low", submissionId);
  assert.equal(missing.status, 404);

  const saved = await report(west, "low", submissionId);
  assert.equal(saved.status, 200);
  const retry = await report(west, "low", submissionId);
  assert.equal(retry.status, 200);
  assert.deepEqual(await retry.json(), await saved.json());

  const next = await visit(west);
  assert.deepEqual(next.totals, { ...before, low: before.low + 1 });
  assert.notEqual(next.submissionId, submissionId);
  assert.equal((await report(west, "low", next.submissionId)).status, 200);
  assert.deepEqual((await visit(west)).totals, { ...before, low: before.low + 2 });
  assert.deepEqual((await visit(ferry)).totals, other.totals);
});

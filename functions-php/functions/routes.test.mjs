import assert from "node:assert/strict";
import test from "node:test";

import { POST as echo } from "./echo.mjs";
import { POST as hello } from "./hello.mjs";
import { GET as viewer } from "./viewer.mjs";

function post(path, body) {
  return new Request(new URL(path, "https://example.space.fast/"), {
    method: "POST",
    headers: typeof body === "string" ? { "content-type": "application/json" } : {},
    body,
  });
}

test("hello accepts form bodies and falls back to world on an empty name", async () => {
  const form = await hello(post("/hello", new URLSearchParams({ name: " Sol " })));
  assert.deepEqual(await form.json(), {
    hello: "Sol",
    runtime: "javascript",
    received: { name: " Sol " },
  });
  const blank = await hello(post("/hello", JSON.stringify({ name: " " })));
  assert.equal((await blank.json()).hello, "world");
});

test("echo rejects blank messages and returns a bounded preview for accepted JSON", async () => {
  const blank = await echo(post("/echo", JSON.stringify({ message: " " })));
  assert.equal(blank.status, 422);
  assert.deepEqual(await blank.json(), { accepted: false, error: "Send a non-empty message." });

  const message = "a".repeat(119) + "é";
  const accepted = await echo(post("/echo", JSON.stringify({ message })));
  assert.equal(accepted.status, 202);
  assert.deepEqual(await accepted.json(), { accepted: true, length: 121, preview: "a".repeat(119) });
});

test("viewer sends the browser to the platform's same-origin session endpoint", () => {
  const response = viewer();
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("location"), "/__spacefast/access/session");
  assert.equal(response.headers.get("cache-control"), "private, no-store");
});

import assert from "node:assert/strict";
import test from "node:test";

const origin = new URL(`http://localhost:${Number(process.env.PORT ?? 4173)}`);
const api = new URL("/wp-json/spacepress/v1/", origin);

function post(path, nickname, message) {
  return fetch(new URL(path, api), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nickname, message }),
    redirect: "error",
  });
}

test("only valid notes appear, and the board renders them as text", async () => {
  const page = await fetch(origin, { redirect: "error" });
  assert.equal(page.status, 200);
  assert.match(await page.text(), /<h1>Window Seat<\/h1>/);

  const marker = crypto.randomUUID();
  const direct = await post("comments", "Finch", marker);
  assert.equal(direct.status, 401);

  const invalid = await post("actions/addComment", "   ", marker);
  assert.equal(invalid.status, 422);
  assert.equal((await invalid.json()).pointer, "/nickname");

  const message = `The <b>blue</b> tram ${marker}`;
  const result = await post("actions/addComment", "  Finch  ", message);
  assert.equal(result.status, 200);
  const { data } = await result.json();
  assert.ok(Number.isInteger(data.id) && data.id > 0);

  const board = await (await fetch(origin, { redirect: "error" })).text();
  assert.match(board, /<strong>Finch<\/strong>/);
  assert.ok(board.includes(`The &lt;b&gt;blue&lt;/b&gt; tram ${marker}`));
  assert.equal(board.includes(message), false);
  assert.equal(board.split(marker).length - 1, 1);
});

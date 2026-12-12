import assert from "node:assert/strict";
import test from "node:test";

import { handler } from "./netlify/functions/newsletter.mjs";
import { POST } from "./spacefast/functions/newsletter.ts";

const url = "https://example.space.fast/api/newsletter";

test("the port keeps the Netlify handler's JSON responses for valid and invalid addresses", async () => {
  for (const email of ["reader@example.com", "missing-domain"]) {
    const body = JSON.stringify({ email });
    const original = await handler({ httpMethod: "POST", body });
    const result = await POST(new Request(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    }));
    assert.equal(result.status, original.statusCode);
    assert.deepEqual(await result.json(), JSON.parse(original.body));
  }
});

test("a regular form submission works without JavaScript", async () => {
  const email = "reader@example.com";
  const result = await POST(new Request(url, {
    method: "POST",
    body: new URLSearchParams({ email }),
  }));
  assert.equal(result.status, 202);
  assert.deepEqual(await result.json(), { ok: true, email });
});

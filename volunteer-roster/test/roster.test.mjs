import assert from "node:assert/strict";
import test from "node:test";
import { chromium } from "playwright";

const origin = `http://localhost:${Number(process.env.PORT ?? 4173)}`;

test("a private signup fills one shift, including when a second form is stale", async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const first = await browser.newPage({ javaScriptEnabled: false });
  const second = await browser.newPage({ viewport: { width: 320, height: 800 } });
  await Promise.all([first.goto(origin), second.goto(origin)]);
  const open = first.getByRole("radio", { disabled: false });
  const before = await open.count();
  assert.ok(before > 0, "Use a fresh local roster with an open shift.");
  const shift = await open.first().getAttribute("value");
  const radio = `input[name="slot"][value="${shift}"]`;
  const name = `Helper-${crypto.randomUUID().slice(0, 8)}`;

  await second.locator(radio).check();
  await second.getByLabel("Name or nickname").fill("   ");
  await second.getByRole("button", { name: "Take this shift" }).click();
  assert.match(await second.getByRole("alert").innerText(), /Use a name/);
  assert.equal(await second.getByRole("radio", { disabled: false }).count(), before);

  await second.locator(radio).check();
  await second.getByLabel("Name or nickname").fill("Latecomer");
  await first.locator(radio).check();
  await first.getByLabel("Name or nickname").fill(name);
  await first.getByRole("button", { name: "Take this shift" }).click();
  assert.match(await first.getByRole("status").innerText(), /on the roster/);

  await second.getByRole("button", { name: "Take this shift" }).click();
  await second.getByRole("alert").filter({ hasText: "shift just filled" }).waitFor();
  await second.reload();
  assert.equal(await second.locator(radio).isDisabled(), true);
  assert.equal(await second.getByRole("radio", { disabled: false }).count(), before - 1);
  assert.equal((await second.content()).includes(name), false);
  assert.equal(await second.evaluate(() => document.documentElement.scrollWidth), 320);
});

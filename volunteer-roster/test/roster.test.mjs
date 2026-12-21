import assert from "node:assert/strict";
import test from "node:test";
import { chromium } from "playwright";

const origin = `http://localhost:${Number(process.env.PORT ?? 4173)}`;

async function openRoster(browser, options) {
  const page = await browser.newPage({ serviceWorkers: "block", ...options });
  await page.route("**/*", (route) =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
  );
  const response = await page.goto(origin);
  assert.match(response.headers()["cache-control"], /no-store/);
  return page;
}

async function replaySignup(page, form) {
  const retry = await page.request.post(`${origin}/wp-json/spacepress/v1/actions/join`, {
    form,
    maxRedirects: 0,
  });
  assert.equal(retry.status(), 303);
  const location = new URL(retry.headers().location, origin);
  assert.equal(location.origin, origin);
  await page.goto(location.href);
}

test("a private signup survives a retry and only organizers can check in a volunteer", async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const [first, second] = await Promise.all([
    openRoster(browser, { javaScriptEnabled: false }),
    openRoster(browser, { viewport: { width: 320, height: 800 } }),
  ]);
  const open = first.getByRole("radio", { disabled: false });
  const before = await open.count();
  assert.ok(before > 0, "Use a fresh local roster with an open shift.");
  const shift = await open.first().getAttribute("value");
  const radio = `input[name="slot"][value="${shift}"]`;
  const submissionId = await first.locator('[name="submissionId"]').inputValue();
  assert.notEqual(await second.locator('[name="submissionId"]').inputValue(), submissionId);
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
  const form = await first.locator("form").evaluate((node) => Object.fromEntries(new FormData(node)));
  await first.getByRole("button", { name: "Take this shift" }).click();
  const confirmation = await first.getByRole("status").innerText();
  assert.match(confirmation, /on the roster/);
  assert.notEqual(await first.locator('[name="submissionId"]').inputValue(), submissionId);

  await replaySignup(first, form);
  assert.equal(await first.getByRole("status").innerText(), confirmation);

  await replaySignup(first, { ...form, nickname: "Another helper" });
  assert.match(await first.getByRole("alert").innerText(), /different request/);
  assert.notEqual(await first.locator('[name="submissionId"]').inputValue(), submissionId);

  await second.getByRole("button", { name: "Take this shift" }).click();
  await second.getByRole("alert").filter({ hasText: "shift just filled" }).waitFor();
  await second.reload();
  assert.equal(await second.locator(radio).isDisabled(), true);
  assert.equal(await second.getByRole("radio", { disabled: false }).count(), before - 1);
  assert.equal((await second.content()).includes(name), false);
  assert.equal(await second.evaluate(() => document.documentElement.scrollWidth), 320);

  const sheet = await second.request.get(`${origin}/organizer/`, { maxRedirects: 0 });
  assert.equal(sheet.status(), 302);
  assert.equal((await sheet.text()).includes(name), false);
  const refused = await second.request.post(`${origin}/wp-json/spacepress/v1/actions/checkIn`, {
    data: { slot: shift },
    maxRedirects: 0,
  });
  assert.ok([401, 403].includes(refused.status()), `Viewer write returned ${refused.status()}`);

  const editor = await openRoster(browser);
  await editor.locator("sp-dev-bar").getByRole("link", { name: "Sign in to edit" }).click();
  await editor.getByRole("link", { name: "Volunteer check-in" }).press("Enter");
  await editor.waitForURL(`${origin}/organizer/`);
  const row = editor.getByRole("listitem").filter({ hasText: name });
  assert.match(await row.innerText(), /Claimed/);
  assert.equal(await editor.getByText("Open", { exact: true }).count(), before - 1);
  await row.getByRole("button", { name: /Check in/ }).press("Enter");
  await row.getByText("Checked in").waitFor();
  await editor.reload();
  await row.getByText("Checked in").waitFor();
  await editor.setViewportSize({ width: 320, height: 800 });
  assert.equal(await editor.evaluate(() => document.documentElement.scrollWidth), 320);

  await second.reload();
  assert.equal((await second.content()).includes(name), false);
  assert.equal(await second.locator(radio).isDisabled(), true);
  assert.equal(await second.getByText("Checked in").count(), 0);
});

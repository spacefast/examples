import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";

export async function flow({ page, guest, member, shot }) {
  const button = name => page.getByRole("button", { name, exact: true });
  const action = (name, args) => "/wp-json/spacepress/v1/actions/" + name + "?" + new URLSearchParams({ input: JSON.stringify(args) });
  await guest.getByRole("link", { name: "Sign in", exact: true }).waitFor();
  await member.getByText("Ask a Space editor", { exact: false }).waitFor();
  const sample = page.waitForRequest("**/actions/saveForm");
  await button("Use sample form").click();
  await page.getByText("Draft saved").waitFor();
  const id = Number(new URL(page.url()).searchParams.get("edit"));
  assert.ok(id > 0);
  const closed = await guest.request.get(action("publishedForm", { id }));
  assert.equal(closed.status(), 404);
  const permissions = await member.evaluate(async ({ path, id }) => {
    const { nonce } = JSON.parse(document.getElementById("wp-script-module-data-@spacepress/client").textContent);
    const headers = { "Content-Type": "application/json", "X-WP-Nonce": nonce };
    const read = await fetch(path, { headers });
    const write = await fetch("/wp-json/spacepress/v1/actions/saveForm", {
      method: "POST", headers,
      body: JSON.stringify({ id, title: "Not allowed", description: "", questions: [], version: 1, intent: "draft" }),
    });
    return [read.status, write.status];
  }, { path: action("readForm", { id }), id });
  assert.deepEqual(permissions, [403, 403]);

  // A second form made from the same sample uses identical question keys.
  const source = await sample;
  const second = await page.request.post(source.url(), {
    headers: { "X-WP-Nonce": await source.headerValue("X-WP-Nonce") },
    data: { ...source.postDataJSON(), title: "Winter workshop" },
  });
  assert.equal(second.status(), 200);
  await page.reload();
  await page.getByRole("textbox", { name: "Full name" }).fill("Preview only");
  await page.getByLabel("Morning, 10 am").check();

  await button("Add question").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Question", { exact: true }).fill("Studio name");
  await dialog.getByRole("button", { name: "Add question", exact: true }).click();
  await button("Move Studio name up").click();
  await button("Edit Studio name").click();
  await dialog.getByLabel("Question", { exact: true }).fill("Company or studio");
  await dialog.getByRole("button", { name: "Apply changes" }).click();
  await button("Save draft").click();
  await page.getByText("Draft saved").waitFor();
  assert.equal(await page.getByRole("textbox", { name: "Full name" }).inputValue(), "Preview only");
  await button("Print studio open day").click();
  await page.getByRole("menuitem", { name: "Winter workshop" }).click();
  await page.getByRole("heading", { name: "Winter workshop" }).waitFor();
  assert.equal(await page.getByRole("textbox", { name: "Full name" }).inputValue(), "");
  assert.equal(await page.getByLabel("Morning, 10 am").isChecked(), false);
  await button("Winter workshop").click();
  await page.getByRole("menuitem", { name: "Print studio open day" }).click();
  await button("Edit Company or studio").waitFor();
  await page.reload();
  await button("Edit Company or studio").waitFor();
  const fields = await page.locator(".questions strong").allTextContents();
  assert.equal(fields[4], "Company or studio");
  await button("Publish").click();
  await page.getByText("Published", { exact: true }).waitFor();
  await page.setViewportSize({ width: 1366, height: 920 });
  await page.mouse.move(0, 0);
  await shot(page, "desktop");
  await page.setViewportSize({ width: 390, height: 844 });
  await shot(page, "mobile");
  await button("Share").click();
  const url = await dialog.getByLabel("Published form URL").inputValue();
  await dialog.getByRole("button", { name: "Close" }).click();

  await page.getByLabel("Form title").fill("Members only draft");
  await button("Save draft").click();
  await page.getByText("Unpublished changes").waitFor();
  await guest.setViewportSize({ width: 360, height: 800 });
  await guest.goto(url);
  await guest.getByRole("heading", { name: "Print studio open day" }).waitFor();
  assert.ok(await guest.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await guest.getByLabel("Full name").fill("Avery Rivers");
  await guest.getByLabel("Email address").fill("avery@example.com");
  await guest.getByLabel("Morning, 10 am").check();
  await guest.getByLabel("4", { exact: true }).check();
  await guest.getByLabel("Company or studio").fill("=SUM(1,2)");
  const sent = guest.waitForRequest("**/actions/submitForm");
  await guest.getByRole("button", { name: "Submit response" }).click();
  const payload = (await sent).postDataJSON();
  await guest.getByText("Response received").waitFor();
  const post = data => guest.request.post("/wp-json/spacepress/v1/actions/submitForm", { data });
  assert.equal((await post(payload)).status(), 200);
  const invalid = await post({ ...payload, submissionId: randomUUID(), values: payload.values.map((v, i) => i === 2 ? "Sold out" : v) });
  assert.equal(invalid.status(), 422);
  const denied = await guest.request.get(action("formResponses", { id, offset: 0 }));
  assert.ok([401, 403].includes(denied.status()));
  await page.getByRole("tab", { name: /Responses/ }).click();
  await page.getByText("Avery Rivers").waitFor();
  await page.getByText("4.0 out of 5", { exact: false }).waitFor();
  assert.equal(await page.locator("details").count(), 1);
  const file = page.waitForEvent("download");
  await button("Export CSV").click();
  const csv = await readFile(await (await file).path(), "utf8");
  assert.match(csv, /"'=SUM\(1,2\)"/);
  assert.match(csv, /"Morning, 10 am"/);
  assert.equal(csv.split("\r\n").length, 2);
  await button("Publish changes").click();
  await page.getByText("Published", { exact: true }).waitFor();
  assert.equal((await post({ ...payload, submissionId: randomUUID() })).status(), 409);
  page.once("dialog", dialog => dialog.accept());
  await button("Close form").click();
  await page.getByText("Draft saved").waitFor();
  await guest.reload();
  await guest.getByText("This form isn’t accepting responses.").waitFor();
  assert.equal((await post({ ...payload, submissionId: randomUUID() })).status(), 404);
  await page.reload();
  await page.getByRole("tab", { name: /Responses 1/ }).click();
  await page.getByText("Avery Rivers").waitFor();
}

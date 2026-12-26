import assert from "node:assert/strict";

export async function flow(context) {
  try {
    await checkProject(context);
  } catch (error) {
    const alerts = await context.page.getByRole("alert").allTextContents();
    if (alerts.length) console.error("Project form errors", alerts);
    throw error;
  }
}

async function checkProject({ page, guest, member, shot }) {
  const button = (name) => page.getByRole("button", { name, exact: true });
  const click = (name) => button(name).click();
  const field = (name) => page.getByLabel(name, { exact: true });
  const dialog = page.getByRole("dialog");
  const heading = (name) => page.getByRole("heading", { name, exact: true }).waitFor();
  const menuItem = (name) => page.getByRole("menuitem", { name, exact: true }).click();

  await guest.getByRole("link", { name: "Sign in", exact: true }).waitFor();
  await member.getByText("Ask your Space administrator", { exact: false }).waitFor();
  await click("Load sample project");
  await heading("Harbor Design Week");
  await button("Install pier markers").waitFor();
  await page.getByText("4 of 10", { exact: true }).waitFor();

  // Check server restrictions independently of the signed-out screen.
  const path = "/wp-json/wp-abilities/v1/abilities/projects/projects-list/run";
  const denied = await guest.request.get(path);
  assert.ok([401, 403].includes(denied.status()), "Guests must not read projects");
  const attempts = await member.evaluate(async (path) => {
    const data = document.getElementById("wp-script-module-data-@spacepress/client");
    const { nonce } = JSON.parse(data.textContent);
    const headers = { "X-WP-Nonce": nonce, "Content-Type": "application/json" };
    const read = await fetch(path, { headers });
    const create = await fetch("/wp-json/spacepress/v1/actions/saveProject", {
      headers, method: "POST",
      body: JSON.stringify({ id: 0, title: "Not allowed", summary: "", archived: false, revision: 0 }),
    });
    return [read.status, create.status];
  }, path);
  assert.deepEqual(attempts, [403, 403], "Subscribers must not read or modify the team plan");

  // Even an editor must use actions for writes, including revision restores.
  const rawWrites = await page.evaluate(async () => {
    const data = document.getElementById("wp-script-module-data-@spacepress/client");
    const { nonce } = JSON.parse(data.textContent);
    const headers = { "X-WP-Nonce": nonce, "Content-Type": "application/json" };
    const plan = new URLSearchParams(location.search).get("project");
    const endpoint = "/wp-json/spacepress/v1/projects";
    const post = await fetch(endpoint, { method: "POST", headers, body: JSON.stringify({ title: "Not allowed", summary: "" }) });
    const patch = await fetch(endpoint + "/" + plan, { method: "PATCH", headers, body: JSON.stringify({ title: "Not allowed" }) });
    const restore = await fetch(endpoint + "/" + plan + "/revisions/1/restore", { method: "POST", headers, body: "{}" });
    return [post.status, patch.status, restore.status];
  });
  assert.deepEqual(rawWrites, [405, 405, 405], "Project writes must run through editor actions");

  await page.setViewportSize({ width: 1366, height: 920 });
  await shot(page, "desktop");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".dates > div").nth(7).waitFor({ state: "detached" });
  await shot(page, "mobile");

  await field("Jump to date").fill("2040-09-10");
  await page.getByText("Sep 2040", { exact: true }).waitFor();
  await click("Show dates for Install pier markers");
  await page.locator('[aria-current="date"]').waitFor();
  await click("Next week");
  await page.locator('[aria-current="date"]').waitFor({ state: "detached" });
  await click("Today");
  await page.locator('[aria-current="date"]').waitFor();
  await click("List");
  await click("Filter tasks");
  await field("Filter by owner").selectOption("Tess Bell");
  assert.deepEqual(await page.locator(".task-title").allTextContents(), ["Approve sign artwork", "Print pocket guides"]);
  await click("Clear");
  await click("Filter tasks");
  await click("Timeline");

  await click("Projects");
  await menuItem("New project");
  await field("Project name").fill("Field recordings");
  await field("Brief").fill("Record twelve early morning bird calls.");
  await click("Create project");
  await heading("Field recordings");
  await click("Add task");
  await field("Task name").fill("Check microphones");
  await field("Workstream").fill("Sound");
  await field("Owner").fill("River Hart");
  await dialog.locator('select[name="stage"]').selectOption("doing");
  await field("Start date").fill("2038-02-16");
  await field("Due date").fill("2038-02-15");
  await click("Create task");
  await dialog.getByRole("alert").filter({ hasText: /due date/ }).waitFor();
  await field("Due date").fill("2038-02-17");
  await click("Create task");
  await click("Check microphones");
  await field("Task name").fill("Test directional mics");
  await field("Notes").fill("Bring spare batteries.");
  await click("Save changes");
  await click("Test directional mics");
  // Simulate a lost response after WordPress commits a comment. A second
  // submission of the same draft must return the original receipt.
  await field("Comment").fill("Battery packs are ready.");
  let receipt;
  await page.route("**/abilities/projects/post-comment/run", async (route) => {
    const committed = await route.fetch();
    assert.equal(committed.status(), 200);
    receipt = await committed.json();
    await route.abort("failed");
  }, { times: 1 });
  await click("Post comment");
  await dialog.getByRole("alert").waitFor();
  assert.equal(await field("Comment").inputValue(), "Battery packs are ready.");
  const retry = page.waitForResponse("**/abilities/projects/post-comment/run");
  await click("Post comment");
  assert.deepEqual(await (await retry).json(), receipt);
  await dialog.getByRole("article").getByText("Battery packs are ready.").waitFor();
  await click("Close");
  // Another tab has an older revision of the same task.
  const [second] = await Promise.all([
    page.waitForEvent("popup"),
    page.evaluate(() => { window.open(location.href, "_blank"); }),
  ]);
  await second.getByRole("button", { name: "Test directional mics", exact: true }).click();
  await second.getByLabel("Notes", { exact: true }).fill("An older draft.");
  await click("Test directional mics");
  await field("Comment").fill("Updated route attached.");
  await click("Post comment");
  await second.getByRole("dialog").getByText("Updated route attached.").waitFor({ timeout: 45_000 });
  assert.equal(await second.getByLabel("Notes", { exact: true }).inputValue(), "An older draft.");
  await click("Close");
  await click("Complete Test directional mics");
  await page.getByText("1 of 1", { exact: true }).waitFor();

  await second.getByRole("button", { name: "Save changes", exact: true }).click();
  await second.getByRole("alert").filter({ hasText: "This record has changed." }).waitFor();
  await second.getByRole("button", { name: "Close", exact: true }).click();
  await second.getByRole("button", { name: "Reopen Test directional mics" }).waitFor({ timeout: 45_000 });
  await second.close();
  await page.reload();
  await heading("Field recordings");
  await button("Reopen Test directional mics").waitFor();
  await click("Test directional mics");
  await dialog.getByRole("article").getByText("Battery packs are ready.").waitFor();
  assert.equal(await dialog.locator('select[name="stage"]').inputValue(), "done");
  assert.equal(await field("Owner").inputValue(), "River Hart");
  assert.equal(await field("Due date").inputValue(), "2038-02-17");
  assert.equal(await field("Notes").inputValue(), "Bring spare batteries.");
  await click("Close");
  await click("Edit project");
  await field("Archive project").check();
  await click("Save changes");
  await page.getByText("Archived. Edit this project to restore it.").waitFor();
  assert.equal(await button("Reopen Test directional mics").isDisabled(), true);
  await click("Edit project");
  await field("Archive project").uncheck();
  await click("Save changes");
  await button("Add task").waitFor();
  await click("Projects");
  await menuItem("Harbor Design Week");
  await page.getByText("4 of 10", { exact: true }).waitFor();
}

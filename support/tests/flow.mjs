import assert from "node:assert/strict";

const button = (page, name) => page.getByRole("button", { name, exact: true });
const text = (page, value) => page.getByText(value, { exact: true });

async function api(page, path, method = "GET", data) {
  return page.evaluate(async ({ path, method, data }) => {
    const { nonce } = JSON.parse(document.getElementById("wp-script-module-data-@spacepress/client").textContent);
    const response = await fetch("/wp-json/spacepress/v1/" + path, {
      method,
      headers: { "Content-Type": "application/json", "X-WP-Nonce": nonce },
      body: data && JSON.stringify(data),
    });
    return { status: response.status, result: await response.json() };
  }, { path, method, data });
}

export async function flow({ page, guest, member, other, shot }) {
  await guest.getByRole("link", { name: "Sign in to Tandem" }).waitFor();
  await button(page, "Load sample requests").click();
  const first = page.getByRole("heading", { name: "Picking up my bike on Saturday" });
  await first.waitFor();
  await page.getByRole("log").getByText(/spare inner tube/).waitFor();
  await page.setViewportSize({ width: 1366, height: 920 });
  await page.mouse.move(0, 0);
  await shot(page, "desktop");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: /Mira Ortiz/ }).waitFor();
  await shot(page, "mobile");
  await page.setViewportSize({ width: 1366, height: 920 });

  // The initial desktop selection has no request URL. A newer ticket must not
  // replace it, discard its draft or receive the old conversation's reply.
  const draft = "We can hold the spare tube at the counter.";
  await page.getByLabel("Your reply").fill(draft);
  const subject = "Brake check for the cargo bike";
  const message = "Can you check the brakes on Thursday?";
  const note = "Reserve the long stand for this visit.";
  const reply = "Yes, bring it by at nine.";
  await button(member, "New request").click();
  await member.getByLabel("Subject").fill(subject);
  await member.getByLabel("Message", { exact: true }).fill(message);
  const release = Promise.withResolvers();
  await member.route("**/wp-abilities/v1/abilities/support/open-ticket/run", async route => {
    await release.promise;
    // The server saves the request, but its response never reaches the browser.
    const committed = await route.fetch();
    assert.equal(committed.status(), 200);
    await route.abort("failed");
  }, { times: 1 });
  await button(member, "Create request").click();
  await button(member, "Creating…").waitFor();
  assert.equal(await member.getByLabel("Subject").isDisabled(), true);
  assert.equal(await member.getByLabel("Message", { exact: true }).isDisabled(), true);
  release.resolve();
  await member.getByRole("dialog").getByRole("alert").waitFor();
  assert.equal(await member.getByLabel("Subject").inputValue(), subject);
  assert.equal(await member.getByLabel("Message", { exact: true }).inputValue(), message);
  await button(member, "Create request").click();
  await member.getByRole("heading", { name: subject }).waitFor();
  const ticketId = Number(new URL(member.url()).searchParams.get("request"));
  assert.ok(ticketId > 0);
  assert.deepEqual((await api(member, "tickets")).result.data.map(row => row.id), [ticketId]);
  const followup = "Should I bring the battery key?";
  await member.getByLabel("Your reply").fill(followup);
  const incoming = page.getByRole("button", { name: new RegExp(subject) });
  await incoming.waitFor({ timeout: 45_000 });
  assert.equal(await page.getByLabel("Your reply").inputValue(), draft);
  // Live keeps cached rows visible during refresh. Wait for a new preview that
  // only the refreshed inbox can show before checking the selection and draft.
  const update = "The front brake squeaks when I stop.";
  await page.route("**/spacepress/v1/_live", async route => {
    const saved = await api(member, "actions/addMessage", "POST", {
      ticketId, internal: false, requestId: crypto.randomUUID(), body: update,
    });
    assert.equal(saved.status, 200);
    await route.continue();
  }, { times: 1 });
  await button(page, "Refresh inbox").click();
  await incoming.getByText(update, { exact: true }).waitFor();
  await first.waitFor();
  assert.equal(await page.getByLabel("Your reply").inputValue(), draft);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: /Mira Ortiz/ }).click();
  await first.waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.setViewportSize({ width: 360, height: 800 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await button(page, "Inbox").click();
  await incoming.waitFor();
  await page.setViewportSize({ width: 1366, height: 920 });
  assert.equal(await page.getByLabel("Your reply").inputValue(), draft);
  await button(page, "Send reply").click();
  await page.getByRole("log").getByText(draft).waitFor();
  await incoming.click();
  await page.getByRole("heading", { name: subject }).waitFor();
  await button(page, "Unassigned").click();
  await page.getByRole("menuitem", { name: "Assign to me" }).click();
  await page.getByRole("button", { name: /^Assigned to / }).waitFor();
  await button(page, "Internal note").click();
  await page.getByLabel("Note", { exact: true }).fill(note);
  await button(page, "Save note").click();
  await page.getByRole("log").getByText(note).waitFor();
  await button(page, "Reply").click();
  await page.getByLabel("Your reply").fill(reply);
  await button(page, "Send reply").click();
  await page.getByRole("log").getByText(reply).waitFor();
  await button(page, "Resolve").click();
  await button(page, "Reopen").waitFor();
  await page.reload();
  await button(page, "Reopen").waitFor();
  await page.getByRole("button", { name: /^Assigned to / }).waitFor();
  await page.getByRole("log").getByText(note).waitFor();

  await text(member, "Resolved").waitFor({ timeout: 45_000 });
  await member.getByRole("log").getByText(reply).waitFor();
  assert.equal(await member.getByText(note).count(), 0);
  // Check authorization at the row boundary, without any UI or query filters.
  const own = await api(member, "messages?orderBy=-id");
  assert.equal(own.status, 200);
  assert.deepEqual(own.result.data.map(row => row.body), ["resolved this request", reply, update, message]);
  assert.equal((await api(other, "tickets/" + ticketId)).status, 404);
  assert.deepEqual((await api(other, "messages")).result.data, []);
  assert.equal((await api(member, "actions/updateTicket", "POST", { ticketId, action: "reopen" })).status, 403);
  assert.equal((await api(member, "actions/addMessage", "POST", {
    ticketId, internal: true, requestId: crypto.randomUUID(), body: note,
  })).status, 403);
  assert.equal((await api(other, "actions/addMessage", "POST", {
    ticketId, internal: false, requestId: crypto.randomUUID(), body: "Wrong account",
  })).status, 404);
  assert.equal((await api(member, "tickets", "POST", { subject })).status, 405);
  assert.equal((await api(member, "tickets/" + ticketId, "PATCH", { resolved: false })).status, 405);
  assert.equal((await api(member, "messages", "POST", { ticketId, kind: "note", body: note })).status, 405);
  assert.equal((await api(member, "tickets/" + ticketId + "/revisions/1/restore", "POST", {})).status, 405);
  await other.reload();
  await text(other, "Your inbox is empty").waitFor();

  assert.equal(await member.getByLabel("Your reply").inputValue(), followup);
  await button(member, "Reply and reopen").click();
  await text(member, "Open").waitFor();
  await button(page, "Resolve").waitFor({ timeout: 45_000 });
  await page.getByRole("log").getByText(followup).waitFor();
  await button(page, "All requests").click();
  await page.getByRole("menuitem", { name: "Assigned to me" }).click();
  await page.getByRole("button", { name: /Mira Ortiz/ }).waitFor({ state: "hidden" });
  await incoming.waitFor();
  assert.equal(await page.locator(".request-row").count(), 1);
  await page.getByRole("region", { name: "Conversation" }).getByRole("button", { name: /^Assigned to / }).click();
  await page.getByRole("menuitem", { name: "Unassign", exact: true }).click();
  await text(page, "No matching requests").waitFor();
  await button(page, "Assigned to me").click();
  await page.getByRole("menuitem", { name: "All requests" }).click();
  await page.getByRole("button", { name: /Mira Ortiz/ }).waitFor();
  await page.getByLabel("Search requests").fill("cargo bike");
  await page.getByRole("button", { name: /Mira Ortiz/ }).waitFor({ state: "hidden" });
  await incoming.waitFor();
  assert.equal(await page.locator(".request-row").count(), 1);
}

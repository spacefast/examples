import assert from "node:assert/strict";

const button = (page, name) => page.getByRole("button", { name, exact: true });
const text = (page, value) => page.getByText(value, { exact: true });

async function action(page, name, input, write = false) {
  return page.evaluate(async ({ name, input, write }) => {
    const { nonce } = JSON.parse(document.getElementById("wp-script-module-data-@spacepress/client").textContent);
    const path = "/wp-json/spacepress/v1/actions/" + name;
    const params = new URLSearchParams({ input: JSON.stringify(input) });
    const response = await fetch(write ? path : path + "?" + params, {
      method: write ? "POST" : "GET",
      headers: { "Content-Type": "application/json", "X-WP-Nonce": nonce },
      body: write ? JSON.stringify(input) : undefined,
    });
    return { status: response.status, result: await response.json() };
  }, { name, input, write });
}

export async function flow({ page, guest, member, other, shot }) {
  await guest.getByRole("link", { name: "Sign in to Tandem" }).waitFor();
  await button(page, "Load sample requests").click();
  const first = page.getByRole("heading", { name: "Picking up my bike on Saturday" });
  await first.waitFor();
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
  await member.route("**/actions/openTicket", async route => {
    await release.promise;
    await route.continue();
  }, { times: 1 });
  await button(member, "Create request").click();
  await button(member, "Creating…").waitFor();
  assert.equal(await member.getByLabel("Subject").isDisabled(), true);
  assert.equal(await member.getByLabel("Message", { exact: true }).isDisabled(), true);
  release.resolve();
  await member.getByRole("heading", { name: subject }).waitFor();
  const ticketId = Number(new URL(member.url()).searchParams.get("request"));
  assert.ok(ticketId > 0);
  await button(page, "Refresh inbox").click();
  const incoming = page.getByRole("button", { name: new RegExp(subject) });
  await incoming.waitFor();
  assert.equal(await first.isVisible(), true, "Refresh changed the active conversation");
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

  await member.reload();
  await text(member, "Resolved").waitFor();
  await member.getByRole("log").getByText(reply).waitFor();
  assert.equal(await member.getByText(note).count(), 0);
  const own = await action(member, "conversation", { ticketId, page: 0 });
  assert.equal(own.status, 200);
  assert.deepEqual(own.result.data.rows.map(row => row.body), ["resolved this request", reply, message]);
  const foreign = await action(other, "conversation", { ticketId, page: 0 });
  assert.equal(foreign.status, 404);
  assert.equal((await action(member, "updateTicket", { ticketId, action: "reopen" }, true)).status, 403);
  assert.equal((await action(member, "addMessage", {
    ticketId, internal: true, requestId: crypto.randomUUID(), body: note,
  }, true)).status, 403);
  assert.equal((await action(other, "addMessage", {
    ticketId, internal: false, requestId: crypto.randomUUID(), body: "Wrong account",
  }, true)).status, 404);
  await other.reload();
  await text(other, "Your inbox is empty").waitFor();

  const followup = "Should I bring the battery key?";
  await member.getByLabel("Your reply").fill(followup);
  await button(member, "Reply and reopen").click();
  await text(member, "Open").waitFor();
  await button(page, "Refresh inbox").click();
  await button(page, "Resolve").waitFor();
  await page.getByRole("log").getByText(followup).waitFor();
  await button(page, "All requests").click();
  await page.getByRole("menuitem", { name: "Assigned to me" }).click();
  await page.getByRole("button", { name: /Mira Ortiz/ }).waitFor({ state: "hidden" });
  assert.equal(await page.locator(".request-row").count(), 1);
  await page.getByRole("region", { name: "Conversation" }).getByRole("button", { name: /^Assigned to / }).click();
  await page.getByRole("menuitem", { name: "Unassign", exact: true }).click();
  await text(page, "No matching requests").waitFor();
  await button(page, "Assigned to me").click();
  await page.getByRole("menuitem", { name: "All requests" }).click();
  await page.getByRole("button", { name: /Mira Ortiz/ }).waitFor();
  await page.getByLabel("Search requests").fill("cargo bike");
  await page.getByRole("button", { name: /Mira Ortiz/ }).waitFor({ state: "hidden" });
  assert.equal(await page.locator(".request-row").count(), 1);
}

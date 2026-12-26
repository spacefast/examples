import assert from "node:assert/strict";

export async function flow({ page, guest, member, shot }) {
  const button = (name) => page.getByRole("button", { name, exact: true });
  const click = async (name) => button(name).click();
  const field = (name) => page.getByLabel(name, { exact: true });
  const paper = page.getByRole("article");
  const ready = async (name) => paper.getByText(name, { exact: true }).waitFor();
  const base = "/wp-json/spacepress/v1/actions/";
  const send = async (label, action, code = 200) => {
    const response = page.waitForResponse((r) => r.url().endsWith(base + action));
    await click(label);
    const result = await response;
    const body = await result.json();
    assert.equal(result.status(), code, body.detail ?? body.message ?? action);
    return body.data;
  };
  await guest.getByRole("link", { name: "Sign in", exact: true }).waitFor();
  await member.getByText(/Ask a Space administrator/).waitFor();
  const denied = await guest.request.get(base + "ledger");
  assert.ok([401, 403].includes(denied.status()), "Guests must not read the ledger.");
  const asUser = (actor, path, body) =>
    actor.evaluate(
      async ({ path, body }) => {
        const data = document.getElementById("wp-script-module-data-@spacepress/client");
        const headers = {
          "X-WP-Nonce": JSON.parse(data.textContent).nonce,
          "Content-Type": "application/json",
        };
        const res = await fetch("/wp-json/spacepress/v1/" + path, {
          method: body ? "POST" : "GET",
          headers,
          body: body && JSON.stringify(body),
        });
        return res.status;
      },
      { path, body },
    );
  assert.equal(await asUser(member, "actions/ledger"), 403);
  assert.equal(await asUser(member, "actions/addSampleLedger", {}), 403);
  assert.equal(await asUser(page, "clients", { name: "Test", email: "studio@example.com", address: "" }), 403);
  await button("Load sample invoices").waitFor();
  const sampleLedger = page.waitForResponse((response) => new URL(response.url()).pathname === base + "ledger");
  await send("Load sample invoices", "addSampleLedger");
  const sample = (await (await sampleLedger).json()).data;
  await ready("INV-1047");
  await ready("$2,800.00");
  await page.getByText("Bank transfer").waitFor();
  await shot(page, "desktop");
  await page.setViewportSize({ width: 390, height: 844 });
  await shot(page, "mobile");
  await page.getByRole("button", { name: /Northline/ }).click();
  await ready("INV-1047");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await click("Back");
  await page.setViewportSize({ width: 1366, height: 920 });
  await click("Clients");
  await click("New client");
  await field("Client name").fill("Lightwell Editions");
  await field("Client email").fill("ap@lightwell.example");
  await field("Billing address").fill("43 River Street\nDenver, CO 80202");
  await send("Save client", "saveClient");
  const client = page.locator(".client-row").filter({ hasText: "Lightwell Editions" });
  await client.getByText("New invoice").click();
  await field("Invoice number").fill("INV-2201");
  await field("Description").fill("Catalog spreads");
  await field("Qty").fill("3");
  await field("Rate ($)").fill("25.17");
  await click("Add item");
  await field("Description").last().fill("Color proof");
  await field("Rate ($)").last().fill("10.08");
  // Stop the read after a successful save. No previous invoice may be printed or edited.
  const nextRead = Promise.withResolvers();
  await page.route("**/actions/ledger?*", (route) => nextRead.resolve(route), { times: 1 });
  await send("Save draft", "saveInvoice");
  const pending = await nextRead.promise;
  await page.getByText("Loading invoices…").waitFor();
  assert.equal(await paper.count(), 0);
  assert.equal(await button("Print or save PDF").count(), 0);
  await pending.fulfill({ status: 503, json: { detail: "Service temporarily unavailable." } });
  await page.getByRole("heading", { name: "Changes saved" }).waitFor();
  await page.getByRole("alert").filter({ hasText: "Service temporarily unavailable." }).waitFor();
  assert.equal(await paper.count(), 0);
  assert.equal(await button("Print or save PDF").count(), 0);
  await click("Try again");
  await ready("INV-2201");
  await ready("Draft invoice");
  // Resume each collection at a different boundary from before the two inserts.
  const input = { beforeBill: sample.bills[2].id, beforeClient: sample.contacts[4].id };
  const rest = await page.evaluate(async (input) => {
    const data = document.getElementById("wp-script-module-data-@spacepress/client");
    const params = new URLSearchParams({ input: JSON.stringify(input) });
    const response = await fetch("/wp-json/spacepress/v1/actions/ledger?" + params, {
      headers: { "X-WP-Nonce": JSON.parse(data.textContent).nonce },
    });
    return (await response.json()).data;
  }, input);
  const ids = (rows) => rows.map((row) => row.id);
  assert.deepEqual(ids(rest.bills), ids(sample.bills.slice(3)));
  assert.deepEqual(ids(rest.contacts), ids(sample.contacts.slice(5)));
  await click("Edit draft");
  await field("Qty").last().fill("2");
  const issued = await send("Issue invoice", "saveInvoice");
  await ready("Invoice");
  assert.equal(await paper.locator(".amount strong").textContent(), "$95.67");
  await click("Record payment");
  await field("Amount ($)").fill("95.68");
  await send("Save payment", "recordPayment", 422);
  await page.getByRole("alert").filter({ hasText: "Amount exceeds the balance due." }).waitFor();
  await field("Amount ($)").fill("20.10");
  await field("Reference").fill("Deposit");
  await send("Save payment", "recordPayment");
  await ready("$75.57");
  const duplicate = await asUser(page, "actions/recordPayment", {
    id: issued.id,
    revision: 2,
    cents: 2010,
    date: new Date().toISOString().slice(0, 10),
    reference: "Deposit",
  });
  assert.equal(duplicate, 409, "A stale payment must not be recorded twice.");
  await page.reload();
  await ready("INV-2201");
  await ready("$75.57");
  await page.getByText("Deposit").waitFor();
  await click("Record payment");
  await send("Save payment", "recordPayment");
  await ready("$0.00");
  assert.equal(await button("Record payment").count(), 0);
  await page.emulateMedia({ media: "print" });
  assert.equal(await page.locator(".rail").isVisible(), false);
  assert.equal(await page.locator(".actions").isVisible(), false);
  assert.equal(await paper.isVisible(), true);
  const pdf = await page.pdf({ format: "Letter" });
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  await page.emulateMedia({ media: "screen" });
  await send("Archive invoice", "archiveInvoice");
  await page.getByText("Invoice archived.").waitFor();
  await field("Filter invoices").selectOption("Archived");
  await ready("INV-2201");
  await send("Restore invoice", "archiveInvoice");
  await page.reload();
  await ready("INV-2201");
  await ready("$0.00");
  await click("Clients");
  await client.getByRole("button", { name: "Edit", exact: true }).click();
  await field("Client name").fill("Lightwell Books");
  await send("Save client", "saveClient");
  await page.getByText("Lightwell Books", { exact: true }).waitFor();
  await click("Invoices");
  await ready("Lightwell Editions");
  await field("Search invoices").fill("northline");
  await ready("INV-1047");
  assert.equal(await page.locator(".bill-row").count(), 1);
}

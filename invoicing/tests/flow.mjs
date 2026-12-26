import assert from "node:assert/strict";

export async function flow({ page, guest, member, shot }) {
  const button = (name) => page.getByRole("button", { name, exact: true });
  const click = async (name) => button(name).click();
  const field = (name) => page.getByLabel(name, { exact: true });
  const paper = page.getByRole("article");
  const ready = async (name) => paper.getByText(name, { exact: true }).waitFor();
  const ability = (action) => "/wp-json/wp-abilities/v1/abilities/invoicing/" + action + "/run";
  const send = async (label, action, code = 200) => {
    const response = page.waitForResponse((r) => new URL(r.url()).pathname === ability(action));
    await click(label);
    const result = await response;
    const body = await result.json();
    assert.equal(result.status(), code, body.detail ?? body.message ?? action);
    return body;
  };
  await guest.getByRole("link", { name: "Sign in", exact: true }).waitFor();
  await member.getByText(/Ask a Space administrator/).waitFor();
  const denied = await guest.request.get(ability("ledger"));
  assert.ok([401, 403].includes(denied.status()), "Guests must not read the ledger.");
  const asUser = (actor, path, body, method = body ? "POST" : "GET") =>
    actor.evaluate(
      async ({ path, body, method }) => {
        const data = document.getElementById("wp-script-module-data-@spacepress/client");
        const headers = {
          "X-WP-Nonce": JSON.parse(data.textContent).nonce,
          "Content-Type": "application/json",
        };
        const res = await fetch(path.startsWith("/") ? path : "/wp-json/spacepress/v1/" + path, {
          method,
          headers,
          body: body && JSON.stringify(body),
        });
        return res.status;
      },
      { path, body, method },
    );
  assert.equal(await asUser(member, "actions/ledger"), 403);
  assert.equal(await asUser(member, "actions/addSampleLedger", {}), 403);
  assert.equal(await asUser(page, "clients", { name: "Test", email: "studio@example.com", address: "" }), 405);
  await button("Load sample invoices").waitFor();
  const sampleLedger = page.waitForResponse((response) => new URL(response.url()).pathname === ability("ledger"));
  await send("Load sample invoices", "add-sample-ledger");
  const sample = await (await sampleLedger).json();
  const billPath = "invoices/" + sample.bills[0].id;
  assert.equal(await asUser(page, billPath, { paid: 1 }, "PATCH"), 405);
  assert.equal(await asUser(page, billPath + "/revisions/1/restore", {}), 405);
  const { clientId, sender, issued: start, due, terms } = sample.bills[0];
  const draft = { id: 0, revision: 0, number: "INV-2201", draft: true, clientId, sender, issued: start, due, terms };
  const line = { description: "Design", quantity: 1, rate: 100 };
  for (const invalid of [{ quantity: 0 }, { rate: 1.5 }]) {
    const status = await asUser(page, "actions/saveInvoice", { ...draft, items: [{ ...line, ...invalid }] });
    assert.equal(status, 422, "Invalid line amounts must not create an invoice.");
  }
  await ready("INV-1047");
  await ready("$2,800.00");
  await page.getByText("Bank transfer").waitFor();
  await shot(page, "desktop");
  const screenPath = "/wp-json/spacepress-admin/v1/screens/receivables";
  const listPath = ability("unpaid-invoices");
  for (const path of [screenPath, listPath]) {
    assert.equal((await guest.request.get(path)).status(), 401);
    assert.equal(await asUser(member, path), 403);
  }
  const expected = sample.bills
    .filter((bill) => !bill.draft && !bill.archived && bill.total > bill.paid)
    .sort((a, b) => a.due.localeCompare(b.due) || a.id - b.id)
    .map((bill) => ({ id: bill.id, due: bill.due, balance: ((bill.total - bill.paid) / 100).toFixed(2) }));
  assert.deepEqual(expected.map((row) => row.balance), ["2400.00", "1475.00", "2800.00"]);
  async function checkReceivables(rows) {
    const read = page.waitForResponse((response) => new URL(response.url()).pathname === listPath);
    await page.goto("/wp-admin/new/screens/receivables");
    const result = await read;
    assert.equal(result.status(), 200);
    // Verify the complete ability payload. Billing details stay in the ledger.
    assert.deepEqual(await result.json(), { rows });
    const screen = page.locator('[data-screen="receivables"]');
    await screen.getByRole("row").nth(rows.length).waitFor();
    const rendered = (await screen.getByRole("row").allInnerTexts()).slice(1);
    assert.deepEqual(rendered.map((row) => row.trim().split(/\s+/)),
      rows.map(({ id, due, balance }) => [String(id), due, balance]));
  }
  await checkReceivables(expected);
  await shot(page, "receivables");
  await page.goto("/");
  await ready("INV-1047");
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
  await send("Save client", "save-client");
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
  await page.route("**" + ability("ledger") + "?*", (route) => nextRead.resolve(route), { times: 1 });
  await send("Save draft", "save-invoice");
  const pending = await nextRead.promise;
  await page.getByText("Loading invoices…").waitFor();
  assert.equal(await paper.count(), 0);
  assert.equal(await button("Print or save PDF").count(), 0);
  await pending.fulfill({ status: 503, json: { code: "unavailable", detail: "Service temporarily unavailable." } });
  await page.getByRole("heading", { name: "Changes saved" }).waitFor();
  await page.getByRole("alert").filter({ hasText: "Service temporarily unavailable." }).waitFor();
  assert.equal(await paper.count(), 0);
  assert.equal(await button("Print or save PDF").count(), 0);
  await shot(page, "retry");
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
  const issued = await send("Issue invoice", "save-invoice");
  await ready("Invoice");
  assert.equal(await paper.locator(".amount strong").textContent(), "$95.67");
  const payment = {
    id: issued.id,
    revision: 2,
    cents: 2010,
    date: new Date().toISOString().slice(0, 10),
    reference: "Deposit",
  };
  for (const invalid of [{ cents: -1 }, { cents: 1.5 }, { date: "2026-02-29" }]) {
    assert.equal(await asUser(page, "actions/recordPayment", { ...payment, ...invalid }), 422);
  }
  // An editor already viewing this invoice sees the deposit without reloading.
  const popup = page.waitForEvent("popup");
  await page.evaluate(() => { window.open("/", "_blank"); });
  const second = await popup;
  const otherInvoice = second.getByRole("article");
  await otherInvoice.getByText("INV-2201", { exact: true }).waitFor();
  await otherInvoice.getByText("$95.67", { exact: true }).first().waitFor();
  await click("Record payment");
  await field("Amount ($)").fill("95.68");
  await send("Save payment", "record-payment", 422);
  await page.getByRole("alert").filter({ hasText: "Amount exceeds the balance due." }).waitFor();
  await field("Amount ($)").fill("20.10");
  await field("Reference").fill("Deposit");
  await send("Save payment", "record-payment");
  await ready("$75.57");
  await otherInvoice.getByText("$75.57", { exact: true }).waitFor({ timeout: 45_000 });
  await second.getByText("Deposit").waitFor();
  await second.close();
  const duplicate = await asUser(page, "actions/recordPayment", payment);
  assert.equal(duplicate, 409, "A stale payment must not be recorded twice.");
  await page.reload();
  await ready("INV-2201");
  await ready("$75.57");
  await page.getByText("Deposit").waitFor();
  await click("Record payment");
  await send("Save payment", "record-payment");
  await ready("$0.00");
  assert.equal(await button("Record payment").count(), 0);
  await page.emulateMedia({ media: "print" });
  assert.equal(await page.locator(".rail").isVisible(), false);
  assert.equal(await page.locator(".actions").isVisible(), false);
  assert.equal(await paper.isVisible(), true);
  const pdf = await page.pdf({ format: "Letter" });
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  await page.emulateMedia({ media: "screen" });
  await send("Archive invoice", "archive-invoice");
  await page.getByText("Invoice archived.").waitFor();
  await field("Filter invoices").selectOption("Archived");
  await ready("INV-2201");
  await send("Restore invoice", "archive-invoice");
  await page.reload();
  await ready("INV-2201");
  await ready("$0.00");
  await click("Clients");
  await client.getByRole("button", { name: "Edit", exact: true }).click();
  await field("Client name").fill("Lightwell Books");
  await send("Save client", "save-client");
  await page.getByText("Lightwell Books", { exact: true }).waitFor();
  await click("Invoices");
  await ready("Lightwell Editions");
  await field("Search invoices").fill("northline");
  await ready("INV-1047");
  assert.equal(await page.locator(".bill-row").count(), 1);
  // Archive the partially paid sample. It has a balance but must leave the queue.
  await send("Archive invoice", "archive-invoice");
  await page.getByText("Invoice archived.").waitFor();
  await checkReceivables(expected.filter((row) => row.id !== sample.bills[0].id));

  // Put Pine & Co. on page two. Pause between pages while both balances change.
  await page.goto("/");
  await ready("INV-2201");
  for (let n = 1; n <= 94; n++) {
    const bill = { ...draft, number: "BATCH-" + n, draft: n !== 94, items: [line] };
    assert.equal(await asUser(page, "actions/saveInvoice", bill), 200);
  }
  // Leave the subscribed tab before intercepting the next ledger load.
  await page.goto("about:blank");
  const boundary = Promise.withResolvers();
  await page.route("**" + ability("ledger") + "?*", (route) => boundary.resolve(route), { times: 1 });
  await page.goto("/");
  const route = await boundary.promise;
  const response = await route.fetch();
  const { bills } = await response.json();
  assert.equal(bills.length, 100);
  const newest = bills[0];
  assert.equal(newest.number, "BATCH-94");
  const pine = sample.bills.find((bill) => bill.number === "INV-1042");
  assert.ok(pine.id < bills.at(-1).id);
  for (const { id, revision } of [newest, pine]) {
    assert.equal(await asUser(page, "actions/recordPayment", { ...payment, id, revision, cents: 25 }), 200);
  }
  await route.fulfill({ response });
  // The newer event belongs to Pine. The earlier page must also be re-read.
  await ready("BATCH-94");
  await paper.getByText("$0.75", { exact: true }).waitFor({ timeout: 45_000 });
  await field("Search invoices").fill("INV-1042");
  await ready("$2,399.75");
}

import assert from "node:assert/strict";

export async function flow({ page, origin, guest, member, shot }) {
  const button = (name) => page.getByRole("button", { name, exact: true });
  const field = (name) => modal.getByLabel(name, { exact: true });
  const select = (name) => modal.getByRole("combobox", { name, exact: true });
  const search = page.getByRole("searchbox", { name: "Search" });
  const modal = page.getByRole("dialog");
  const pipeline = page.getByRole("heading", { name: "Sales pipeline" });
  const card = page.getByRole("button", { name: /Harbor Guide/ });
  const company = "Mooring Books";

  await guest.getByRole("link", { name: "Sign in", exact: true }).waitFor();
  await member.getByText(/Ask a Space administrator/).waitFor();
  const action = `${origin}/wp-json/spacepress/v1/actions/`;
  const ability = (slug) => `${origin}/wp-json/wp-abilities/v1/abilities/crm/${slug}/run`;
  // Hold a real save in flight while checking every affected control.
  async function submitWhilePending(name, label, controls) {
    const url = ability(name);
    const release = Promise.withResolvers();
    await page.route(url, async (route) => {
      await release.promise;
      await route.continue();
    }, { times: 1 });
    const requested = page.waitForRequest(url);
    try {
      await button(label).click();
      await requested;
      for (const control of controls) assert.equal(await control.isDisabled(), true, control.toString());
    } finally {
      release.resolve();
    }
  }

  const sales = `${action}sales?${new URLSearchParams({ input: JSON.stringify({ offset: 0 }) })}`;
  const restricted = await member.evaluate(async (url) => {
    const { nonce } = JSON.parse(document.getElementById("wp-script-module-data-@spacepress/client").textContent);
    const response = await fetch(url, { headers: { "X-WP-Nonce": nonce } });
    return response.status;
  }, sales);
  assert.equal(restricted, 403, "Subscriber must not read team records.");
  const denied = await guest.request.get(sales);
  assert.ok([401, 403].includes(denied.status()), "Guests must not read the pipeline.");
  const write = await guest.request.post(`${action}loadSample`, { data: {} });
  assert.ok([401, 403].includes(write.status()), "Guests must not create data.");

  await button("Load sample pipeline").click();
  await page.getByText("Exhibition graphics", { exact: true }).waitFor();
  for (const [size, width, height] of [
    ["desktop", 1366, 920],
    ["mobile", 390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await shot(page, size);
  }

  // Even an editor cannot bypass the transaction by changing a row directly.
  const direct = await page.evaluate(async () => {
    const { nonce } = JSON.parse(document.getElementById("wp-script-module-data-@spacepress/client").textContent);
    const send = async (method, path, body) => {
      const response = await fetch("/wp-json/spacepress/v1/" + path, {
        method, headers: { "X-WP-Nonce": nonce, "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      return response.status;
    };
    return [
      await send("POST", "contacts", { name: "Rae", company: "Loop", email: "rae@example.org", revision: 1 }),
      await send("PATCH", "contacts/1", { name: "Rae" }),
      await send("POST", "contacts/1/revisions/1/restore", {}),
    ];
  });
  assert.deepEqual(direct, [405, 405, 405]);

  await button("Contacts").click();
  await button("New contact").click();
  await field("Full name").fill("Nia Dale");
  await field("Company").fill(company);
  await field("Email").fill("nia@mooring.example");
  await button("Save contact").click();
  await modal.waitFor({ state: "hidden" });
  const person = page.getByRole("button", { name: /Mooring Books/ });
  await person.click();
  await field("Full name").fill("Nia Wells");
  await button("Save contact").click();
  await modal.waitFor({ state: "hidden" });
  await search.fill("Wells");
  await person.waitFor();
  assert.equal(await person.count(), 1);
  await person.click();
  await button("New deal").click();
  assert.match(await select("Contact").locator("option:checked").innerText(), /Nia Wells/);
  await field("Deal name").fill("Harbor Guide");
  await field("Value (USD)").fill("1524.501");
  await button("Create deal").click();
  await modal.getByText(/up to two decimal places/).waitFor();
  await field("Value (USD)").fill("1524.50");
  await field("Next step (optional)").fill("Review proof on Tuesday");
  await button("Create deal").click();
  await modal.waitFor({ state: "hidden" });
  await pipeline.waitFor();
  assert.match(await card.innerText(), /\$1,524\.50/);

  await page.setViewportSize({ width: 1366, height: 920 });
  const target = page.getByRole("region", { name: "Proposal" });
  await card.dragTo(target.getByRole("heading", { name: "Proposal" }), { steps: 12 });
  await target.getByText("Harbor Guide").waitFor();
  async function editorTab() {
    const popup = page.waitForEvent("popup");
    await page.evaluate(() => { window.open("/", "_blank"); });
    return popup;
  }
  const secondTab = await editorTab();
  await secondTab.getByRole("button", { name: /Harbor Guide/ }).click();
  const otherPanel = secondTab.getByRole("dialog");
  await otherPanel.getByLabel("Next step (optional)").fill("Keep this draft");
  await card.click();
  await select("Stage").selectOption("Won");
  await field("Next step (optional)").fill("Send final artwork");
  await field("Note").fill("Approved the first proof.");
  // Saving the note succeeds, but the next read fails. Retry only the read.
  await page.route(ability("sales") + "?*", (route) => route.fulfill({
    status: 503, json: { code: "unavailable", message: "The service is temporarily unavailable.", data: { status: 503 } },
  }), { times: 1 });
  await submitWhilePending("add-note", "Add note", [field("Note")]);
  await modal.getByRole("alert").getByText(/temporarily unavailable/).waitFor();
  assert.equal(await field("Note").inputValue(), "");
  assert.equal(await field("Next step (optional)").inputValue(), "Send final artwork");
  await shot(page, "retry");
  await button("Try again").click();
  await modal.getByText("Approved the first proof.").waitFor();
  assert.equal(await field("Next step (optional)").inputValue(), "Send final artwork");
  assert.equal(await select("Stage").inputValue(), "Won");
  await submitWhilePending("save-deal", "Save changes", [
    field("Deal name"), select("Contact"), select("Stage"), field("Note"),
  ]);
  await modal.waitFor({ state: "hidden" });
  // Live activity follows the other tab's edits without replacing this draft or its revision.
  await otherPanel.getByText("Moved from Proposal to Won").waitFor({ timeout: 45_000 });
  await otherPanel.getByText("Approved the first proof.").waitFor();
  assert.equal(await otherPanel.getByLabel("Next step (optional)").inputValue(), "Keep this draft");
  assert.equal(await otherPanel.getByRole("combobox", { name: "Stage" }).inputValue(), "Proposal");
  // An older form cannot overwrite a stage change committed in another tab.
  await secondTab.getByRole("combobox", { name: "Stage" }).selectOption("Lost");
  await secondTab.getByRole("button", { name: "Save changes" }).click();
  await secondTab.getByText(/Another editor changed this record/).waitFor();
  await secondTab.close();
  await page.reload();
  await page.getByRole("region", { name: "Won" }).getByText("Harbor Guide").waitFor();
  await search.fill("mooring");
  assert.equal(await page.locator(".crm-card").count(), 1);
  await card.click();
  await modal.getByText("Moved from Qualified to Proposal").waitFor();
  await modal.getByText("Moved from Proposal to Won").waitFor();
  await modal.getByText("Approved the first proof.").waitFor();
  await select("Stage").selectOption("Lost");
  await button("Save changes").click();
  await modal.waitFor({ state: "hidden" });
  await button("Back to pipeline").waitFor();
  await card.waitFor();
  await button("Activity").click();
  await search.fill("first proof");
  await page.getByText("Approved the first proof.").waitFor();
  await page.getByRole("button", { name: /Harbor Guide/ }).click();
  assert.equal(await select("Stage").inputValue(), "Lost");
  await page.keyboard.press("Escape");
  await modal.waitFor({ state: "hidden" });
  await button("Contacts").click();
  await person.click();
  await field("Full name").fill("Nia Park");
  await submitWhilePending("save-contact", "Save contact", [
    field("Full name"), field("Email"), button("New deal"), modal.getByRole("button", { name: /Harbor Guide/ }),
  ]);
  await modal.waitFor({ state: "hidden" });
  await person.getByText("Nia Park").waitFor();

  // Both steps send personal data in a POST body and require editor access.
  const header = "name,company,email";
  const first = 'Mira Lee,"Northline, Inc.",MIRA@example.org';
  const csv = [header, first, "Pia Rao,Blue Finch,pia@example.org", "Ari Noor,Studio Elm,ari@example.org"].join("\n");
  const permissions = await member.evaluate(async ({ urls, csv }) => {
    const { nonce } = JSON.parse(document.getElementById("wp-script-module-data-@spacepress/client").textContent);
    return Promise.all(urls.map(async (url, i) => {
      const input = i === 0 ? { csv } : { csv, requestId: crypto.randomUUID() };
      const response = await fetch(url, {
        method: "POST", headers: { "X-WP-Nonce": nonce, "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
      });
      return response.status;
    }));
  }, { urls: [ability("preview-contacts"), ability("import-contacts")], csv });
  assert.deepEqual(permissions, [403, 403]);

  await page.setViewportSize({ width: 390, height: 844 });
  await button("Import CSV").click();
  async function preview(text) {
    await field("CSV text").fill(text);
    await button("Preview contacts").click();
  }
  for (const [text, message] of [
    ["company,name,email\n" + first, "Row 1 must be name,company,email."],
    [[header, first, "Pia,Blue Finch,bad"].join("\n"), "Row 3. Enter a valid email address."],
    [[header, first, "Pia,Blue Finch,mira@example.org"].join("\n"), "Row 3. This email appears twice in the CSV."],
    [[header, first, "Nia,Books,nia@mooring.example"].join("\n"), "Row 3. This email belongs to another contact."],
    [[header, ...Array(26).fill(first)].join("\n"), "Include 1 to 25 contacts below the header."],
  ]) {
    await preview(text);
    await modal.getByText(message, { exact: true }).waitFor();
    assert.equal(await field("CSV text").inputValue(), text);
  }
  // A second tab adds the last row after the preview. The first three rows must remain uncommitted.
  await preview(csv + "\nKim Jo,Sparrow,kim@example.org");
  await button("Import 4 contacts").waitFor();
  const colleague = await editorTab();
  await colleague.getByRole("button", { name: "Contacts", exact: true }).click();
  await colleague.getByRole("button", { name: "New contact", exact: true }).click();
  await colleague.getByLabel("Full name").fill("Kim Jo");
  await colleague.getByLabel("Company").fill("Sparrow");
  await colleague.getByLabel("Email").fill("kim@example.org");
  await colleague.getByRole("button", { name: "Save contact" }).click();
  await colleague.getByText("Kim Jo", { exact: true }).waitFor();
  await colleague.close();
  await button("Import 4 contacts").click();
  await modal.getByText("Row 5. This email belongs to another contact.").waitFor();
  await button("Edit CSV").click();

  const previewRequest = page.waitForRequest(ability("preview-contacts"));
  await preview(csv);
  assert.equal((await previewRequest).method(), "POST");
  const review = modal.getByRole("list", { name: "CSV rows" });
  await review.getByText(/Northline, Inc\./).waitFor();
  await review.getByText("mira@example.org", { exact: true }).waitFor();
  await shot(page, "import");
  await button("Edit CSV").click();
  assert.equal(await field("CSV text").inputValue(), csv);
  await preview(csv);

  // The write commits, but the client loses its reply. Retrying adds no duplicate rows or activity.
  await page.route(ability("import-contacts"), async (route) => {
    const saved = await route.fetch();
    assert.equal(saved.status(), 200);
    await route.abort();
  }, { times: 1 });
  await button("Import 3 contacts").click();
  await modal.getByText(/Import unconfirmed/).waitFor();
  await button("Import 3 contacts").click();
  await modal.waitFor({ state: "hidden" });
  await search.fill("mira@example.org");
  await page.getByText("Mira Lee", { exact: true }).waitFor();
  assert.equal(await page.locator(".crm-directory button").count(), 1);
  await button("Activity").click();
  await search.fill("Imported contact from CSV");
  assert.equal(await page.getByText("Imported contact from CSV", { exact: true }).count(), 3);
}

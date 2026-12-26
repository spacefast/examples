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
  const popup = page.waitForEvent("popup");
  await page.evaluate(() => {
    window.open("/", "_blank");
  });
  const secondTab = await popup;
  await secondTab.getByRole("button", { name: /Harbor Guide/ }).click();
  await card.click();
  await field("Note").fill("Approved the first proof.");
  await button("Add note").click();
  await modal.getByText("Approved the first proof.").waitFor();
  await select("Stage").selectOption("Won");
  await button("Save changes").click();
  await modal.waitFor({ state: "hidden" });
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
}

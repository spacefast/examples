import assert from "node:assert/strict";

export async function checkHelp({ page, guest, shot }) {
  await guest.goto("/guide/");
  await guest.getByRole("link", { name: "Workshop help" }).click();
  await guest.getByRole("heading", { name: "Workshop help" }).waitFor();
  assert.equal(await guest.getByRole("button", { name: "Load sample articles" }).count(), 0);

  const denied = await guest.request.post("/wp-json/spacepress/v1/actions/addHelpArticles", { data: {} });
  assert.ok([401, 403].includes(denied.status()), "Guests cannot publish sample articles");

  await page.goto("/help/");
  await page.getByRole("button", { name: "Load sample articles" }).click();
  await page.getByRole("link", { name: "Find the right inner tube" }).waitFor();
  assert.equal(await page.locator("article").count(), 2);
  const drafts = await page.evaluate(async () => {
    const { nonce } = JSON.parse(document.getElementById("wp-script-module-data-@spacepress/client").textContent);
    const response = await fetch("/wp-json/spacepress/v1/articles?status=draft", { headers: { "X-WP-Nonce": nonce } });
    return (await response.json()).data.map((article) => article.slug);
  });
  assert.deepEqual(drafts, ["change-a-fitting"]);

  await guest.reload();
  await guest.setViewportSize({ width: 1366, height: 920 });
  await shot(guest, "help");
  const query = guest.getByRole("searchbox", { name: "Search articles" });
  await query.fill("Presta");
  await guest.getByRole("button", { name: "Search" }).click();
  await guest.waitForURL(/\?q=Presta/);
  assert.equal(await query.inputValue(), "Presta");
  assert.equal(await guest.locator("article").count(), 1);
  await guest.getByRole("link", { name: "Find the right inner tube" }).click();
  await guest.getByRole("heading", { name: "Check the valve" }).waitFor();
  assert.match(await guest.title(), /Find the right inner tube/);
  assert.equal(await guest.locator("article strong").innerText(), "37-622");
  await guest.setViewportSize({ width: 390, height: 844 });
  await shot(guest, "article");
  await guest.getByRole("link", { name: "All articles" }).click();
  await guest.getByRole("heading", { name: "Workshop help" }).waitFor();
  assert.equal(await guest.locator("article").count(), 2);

  // The public route must exclude unpublished posts even if a visitor guesses the slug.
  const draft = await guest.request.get("/help/change-a-fitting/");
  assert.equal(draft.status(), 404);
  assert.doesNotMatch(await draft.text(), /Change a fitting appointment/);
  const search = await guest.request.get("/help/?q=fitting");
  assert.equal(search.status(), 200);
  assert.match(await search.text(), /No matching articles/);
}

import assert from "node:assert/strict";
import { resolve, sep } from "node:path";
import { chromium } from "playwright";

// Exercise the files in their published layout, including a non-root base URL.
const dir = resolve(process.argv[2] ?? "dist");
const prefix = "https://relay.invalid/preview/";
const browser = await chromium.launch();
try {
  for (const width of [390, 1280]) {
    const page = await browser.newPage({ offline: true, viewport: { width, height: 900 } });
    const failures = [];
    const modules = new Set();
    let rejectNewModules = false;
    page.on("pageerror", (error) => failures.push(error.message));
    page.setDefaultTimeout(5000);
    await page.route("**/*", async (route) => {
      const url = route.request().url();
      const file = resolve(dir, url.slice(prefix.length).split("?")[0]);
      if (!url.startsWith(prefix) || !file.startsWith(dir + sep)) {
        failures.push(url);
        return route.abort();
      }
      if (file.endsWith(".js")) {
        if (rejectNewModules && !modules.has(file)) return route.abort();
        modules.add(file);
      }
      await route.fulfill({ path: file });
    });
    const select = page.getByLabel("Depot", { exact: true });
    const click = (name) => page.getByRole("button", { name, exact: true }).click();
    await page.goto(prefix + "index.html");
    await page.getByText("+7,335 kWh").waitFor();
    assert.equal(await page.locator("tbody tr").count(), 8);
    assert.equal(
      await page.locator("table").evaluate((el) => getComputedStyle(el).borderCollapse),
      "collapse",
    );
    await click("7d");
    await select.selectOption("Beacon");
    await page.reload();
    await page.getByText("+227 kWh").waitFor();
    assert.equal(await page.locator("tbody tr").count(), 1);
    const initial = modules.size;
    await click("Explore daily readings");
    await page.getByText("Net +63 kWh").waitFor();
    assert.ok(modules.size > initial, "The daily view should load on demand");
    await page.getByRole("slider").press("Home");
    assert.equal(await page.getByRole("slider").getAttribute("aria-valuetext"), "23 Jun");
    await page.goBack();
    await page.getByText("+973 kWh").waitFor();
    assert.equal(await select.inputValue(), "");
    await page.getByLabel("Sort depots").selectOption("depot");
    assert.equal(await page.locator("tbody th").first().textContent(), "Beacon");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    if (width === 390) {
      modules.clear();
      await page.reload();
      await page.getByText("+973 kWh").waitFor();
      rejectNewModules = true;
      await click("Explore daily readings");
      await page.getByRole("alert").waitFor();
      await click("30d");
      await page.getByText("+7,335 kWh").waitFor();
      rejectNewModules = false;
      await page.getByRole("link", { name: "Reload this view" }).click();
      await page.getByText("+7,335 kWh").waitFor();
      await click("Explore daily readings");
      await page.getByRole("slider").waitFor();
    }
    await page.close();
    assert.deepEqual(failures, []);
    console.log("Verified dashboard at", width);
  }
} finally {
  await browser.close();
}

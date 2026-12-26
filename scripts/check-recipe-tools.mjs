// Run from the repository root after installing volunteer-roster/test's Playwright.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import path from "node:path";
import { savings } from "./flows/savings.mjs";
import { tip } from "./flows/tip.mjs";

const root = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(root, "volunteer-roster/test/package.json"));
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });

try {
  for (const [slug, flow] of Object.entries({ savings, tip })) {
    const site = path.join(root, "recipes", slug, "site");
    for (const width of [320, 390, 1366]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, serviceWorkers: "block" });
      page.setDefaultTimeout(5000);
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      // These calculators work offline, including when fonts or the badge can't load.
      await page.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.origin !== "https://recipe.test") return route.abort();
        const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
        return route.fulfill({ path: path.join(site, file) });
      });
      await page.goto("https://recipe.test/");
      await flow(page);
      assert.deepEqual(errors, []);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.close();
      console.log(`ok ${slug} at ${width}px`);
    }
  }
} finally {
  await browser.close();
}

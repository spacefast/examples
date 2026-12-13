import assert from "node:assert/strict";
import test from "node:test";
import { chromium } from "playwright";
import { createClient } from "spacepress/client";
import { SCHEMA } from "../sp/_generated/client/schema.ts";

const origin = `http://localhost:${Number(process.env.PORT ?? 4173)}`;
const club = createClient(SCHEMA, { url: `${origin}/wp-json` });

test(
  "overlapping votes use one ballot and both tabs remember the last film",
  { timeout: 60_000 },
  async (t) => {
    const browser = await chromium.launch();
    t.after(() => browser.close());
    const context = await browser.newContext({ viewport: { width: 320, height: 800 } });
    const first = await context.newPage();
    const second = await context.newPage();
    const before = await club.actions.results();
    for (const page of [first, second]) {
      await page.goto(origin);
      await page.getByRole("button", { name: "Print tally" }).waitFor();
    }

    // Delay the first confirmation after WordPress has recorded the vote.
    const recorded = Promise.withResolvers();
    const release = Promise.withResolvers();
    await first.route("**/vote/run", async (route) => {
      const response = await route.fetch();
      recorded.resolve();
      await release.promise;
      await route.fulfill({ response });
    });
    await first.getByRole("button", { name: "Vote for Amber Dunes" }).click();
    await recorded.promise;
    try {
      await second.getByRole("button", { name: "Vote for Pool Season" }).click();
      await second.getByRole("status").filter({ hasText: "Saving" }).waitFor();
      await second.waitForFunction(async () => (await navigator.locks.query()).pending.length > 0);
      assert.deepEqual(await club.actions.results(), { ...before, dunes: before.dunes + 1 });
    } finally {
      release.resolve();
    }

    for (const page of [first, second]) {
      const choice = page.getByRole("button", { pressed: true, name: /Pool Season/ });
      await choice.waitFor();
      await page.reload();
      await choice.waitFor();
      await page.getByRole("progressbar", { name: "Pool Season" }).waitFor();
    }
    assert.deepEqual(await club.actions.results(), { ...before, pool: before.pool + 1 });

    await second.addStyleTag({ content: ":root { font-size: 200% }" });
    assert.equal(await second.evaluate(() => document.documentElement.scrollWidth), 320);
    const bars = await second
      .getByRole("progressbar")
      .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().width));
    assert.equal(bars.length, 3);
    assert.ok(bars.every((width) => width > 0));
  },
);

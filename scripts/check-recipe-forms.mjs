#!/usr/bin/env node
// Submits every recipe form that saves replies, against a real local Space.
// For each recipe it checks that a failed request shows an error, that a retry
// stores one private row, that only an editor can read the inbox and CSV,
// that sending the form without JavaScript keeps the answers out of the URL,
// and that entries for a public wall stay hidden until an editor shows them.
//
//   npm ci --prefix volunteer-roster/test
//   node scripts/check-recipe-forms.mjs [slug...]
//
// SF_CLI selects a CLI entry file. CHROMIUM selects a browser binary.
import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { cp, mkdtemp } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const root = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(root, "volunteer-roster/test/package.json"));
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");
const cli = process.env.SF_CLI ? ["node", process.env.SF_CLI] : ["npx", "--yes", "spacefast@0.19.0"];
const all = readdirSync(path.join(root, "recipes")).filter((slug) =>
  existsSync(path.join(root, "recipes", slug, "site/sp/replies.ts")),
);
const slugs = process.argv.length > 2 ? process.argv.slice(2) : all;
const basePort = Number(process.env.PORT ?? 4500);
const action = "**/actions/saveReply";
const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10); // forms refuse past dates

async function fill(form, email) {
  for (const field of await form.locator("input, select, textarea").all()) {
    if (!(await field.isVisible()) || !(await field.isEnabled())) continue;
    if ((await field.getAttribute("name")) === "anon") continue;
    const tag = await field.evaluate((node) => node.tagName);
    const type = await field.getAttribute("type");
    if (tag === "SELECT") {
      const values = await field.locator("option:not([disabled])").evaluateAll((all) => all.map((o) => o.value));
      await field.selectOption(values.find(Boolean));
    } else if (type === "email") await field.fill(email);
    else if (type === "date") await field.fill(nextMonth);
    else if (type === "number") await field.fill((await field.getAttribute("min")) ?? "4");
    else if (type === "tel") await field.fill("212 555 0148");
    else if (type === "checkbox") await field.check();
    else if (type !== "radio") await field.fill("Mara Lindqvist");
  }
}

async function check(slug, port, browser) {
  const site = await mkdtemp(path.join(tmpdir(), `recipe-${slug}-`));
  await cp(path.join(root, "recipes", slug, "site"), site, {
    recursive: true,
    filter: (source) => !/\/(node_modules|dist)$/.test(source),
  });
  let served = site;
  if (existsSync(path.join(site, "package.json"))) {
    const install = existsSync(path.join(site, "package-lock.json")) ? ["npm", "ci"] : ["bun", "install"];
    await run(install[0], install.slice(1), { cwd: site });
    await run("npm", ["run", "build"], { cwd: site });
    // Serve what gets published, away from the framework project around it.
    served = await mkdtemp(path.join(tmpdir(), `built-${slug}-`));
    await cp(path.join(site, "dist"), served, { recursive: true });
  }
  const studio = await mkdtemp(path.join(tmpdir(), "recipe-studio-"));
  const dev = spawn(cli[0], [...cli.slice(1), "dev", "--port", String(port)], {
    cwd: served,
    detached: true,
    env: { ...process.env, DEV_CONFIG_DIR: studio, STUDIO_PROCESS_MANAGER_HOME: studio },
  });
  let log = "";
  dev.stdout.on("data", (chunk) => (log += chunk));
  dev.stderr.on("data", (chunk) => (log += chunk));
  const origin = `http://localhost:${port}`;
  async function localBrowser(options = {}) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 }, serviceWorkers: "block", reducedMotion: "reduce", ...options,
    });
    await context.route("**/*", (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
    );
    return context;
  }
  const context = await localBrowser();
  context.setDefaultTimeout(15000);
  try {
    const deadline = Date.now() + 180000;
    while (!log.includes("Ctrl+C stops everything")) {
      assert.ok(Date.now() < deadline && dev.exitCode === null, `sf dev did not start\n${log}`);
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    // sf dev in CLI 0.19.0 serves the static homepage only at /index.html.
    const home = `${origin}/index.html`;
    await page.goto(home, { waitUntil: "load" });
    if (slug === "garden") {
      const bed = page.getByRole("button", { name: /^Bed 9 / });
      await bed.waitFor();
      if (process.env.SHOTS) {
        for (const [size, width, height] of [["desktop", 1366, 940], ["mobile", 390, 844]]) {
          await page.setViewportSize({ width, height });
          await page.screenshot({ path: path.join(process.env.SHOTS, `garden-${size}.png`) });
        }
      }
      const taken = await context.request.post(`${origin}/wp-json/spacepress/v1/actions/saveReply`, {
        data: {
          name: "Test", email: "garden@example.com", street: "", size: "family",
          note: "", submissionId: crypto.randomUUID(), bed: 1,
        },
      });
      assert.equal(taken.status(), 422);
      assert.equal((await taken.json()).code, "bed_taken");
      await bed.click();
      await page.locator("#planNews").getByRole("button", { name: "Request bed 9" }).click();
      assert.equal(await page.locator("#joinButton").innerText(), "Request bed 9");
    }
    if (slug === "fundraiser") await page.locator("[data-donate]").first().click();
    const form = page
      .locator("form")
      .filter({ has: page.locator("[type=email], [type=tel], textarea") })
      .first();
    await form.scrollIntoViewIfNeeded();
    // These sites are public, so the form says that it saves what people enter.
    await form.getByText("This is an example site.").waitFor();
    // A success message that shows before anyone submits is a false receipt.
    const shown = await page.locator("[hidden]").evaluateAll((all) =>
      all
        .filter((node) => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden")
        .map((node) => node.id || node.className),
    );
    assert.deepEqual(shown, [], "Hidden elements are visible");
    const email = `mara+${slug}@example.com`;
    const typed = (await form.locator("[type=email]").count())
      ? email
      : (await form.locator("[type=tel]").count())
        ? "212 555 0148"
        : "Mara Lindqvist";
    const radio = form.locator('[type="radio"][value="accept"]');
    if (await radio.count()) await form.locator("label").filter({ has: page.locator('[value="accept"]') }).click();
    await fill(form, email);

    // On a slow connection someone can send a form before its script is there.
    const plain = await localBrowser({ javaScriptEnabled: false });
    const pages = existsSync(path.join(served, "public")) ? path.join(served, "public") : served;
    for (const file of readdirSync(pages, { recursive: true }).filter((name) => name.endsWith(".html"))) {
      const early = await plain.newPage();
      await early.goto(`${origin}/${file}`, { waitUntil: "load" });
      for (const bare of await early.locator("form").all()) {
        if (!(await bare.isVisible())) continue;
        await fill(bare, email);
        const send = bare.locator("[type=submit], button:not([type])").first();
        if (await send.count()) await send.click();
        else await bare.locator("input").first().press("Enter"); // a calculator without a button
        await early.waitForTimeout(300);
        assert.equal(new URL(early.url()).search, "", `${file} puts the answers in the URL`);
      }
      await early.close();
    }
    await plain.close();

    const editor = await localBrowser();
    await editor.request.get(`${origin}/studio-auto-login?redirect_to=%2Finbox%2F`, { maxRedirects: 0 });
    const inbox = await editor.newPage();
    // Store the reply but lose the response, as a dropped connection would.
    const pending = Promise.withResolvers();
    await page.route(action, (route) => pending.resolve(route), { times: 1 });
    await Promise.all([page.waitForRequest(action), form.locator("[type=submit]").click()]);
    const dropped = await pending.promise;
    assert.equal((await dropped.fetch()).status(), 200);
    if (slug === "garden") {
      // A second visitor saw the request marker before the organizer closed the bed.
      const visitor = await context.newPage();
      await visitor.goto(home);
      await visitor.getByRole("button", { name: /^Bed 9 .*Already requested/ }).click();
      await fill(visitor.locator("#waitlistForm"), "another@example.com");
      await inbox.goto(`${origin}/inbox/`);
      await inbox.getByRole("button", { name: "Mark bed 9 as taken" }).click();
      await inbox.getByRole("status").filter({ hasText: "Bed 9 is now taken on the public plan." }).waitFor();
      await visitor.route("**/actions/bedChanges", (request) => request.abort(), { times: 1 });
      await visitor.locator("#joinButton").click();
      await visitor.getByText("Bed 9 is taken now.", { exact: false }).waitFor();
      await visitor.getByRole("button", { name: "Reload the plan" }).click();
      await visitor.locator('div[data-bed="9"]').waitFor();
      assert.equal(await visitor.locator("#joinButton").innerText(), "Join the plot waitlist");
      assert.equal(await visitor.locator("#wl-email").inputValue(), "another@example.com");
      await visitor.close();
    }
    await dropped.abort();
    const alert = page.getByText("We couldn't save that. Check your connection and try again.");
    await alert.waitFor();
    assert.ok(await form.isVisible(), "The form disappeared without a saved reply");
    // A retry sends the form again, or asks for the receipt of the first try.
    const saved = page.waitForResponse(/\/actions\/(saveReply|receipt)/);
    await form.locator("[type=submit]").click();
    assert.equal((await saved).status(), 200);
    await alert.waitFor({ state: "hidden" });
    if (slug === "proposal") {
      await page.locator("#accepted").getByText("Reference ACME-0001.").waitFor();
      assert.ok(!(await form.isVisible()), "The form is still open under the acceptance");
      assert.ok(!(await page.locator("#expired, #pending").filter({ visible: true }).count()), "The acceptance has a second message");
    }
    assert.deepEqual(errors, []);

    const signedOut = await context.request.get(`${origin}/inbox/`, { maxRedirects: 0 });
    assert.equal(signedOut.status(), 302, "A visitor opened the inbox");
    const csvOut = await context.request.get(`${origin}/inbox/export`, { maxRedirects: 0 });
    assert.ok([302, 401, 403].includes(csvOut.status()), `A visitor got the CSV: ${csvOut.status()}`);
    const direct = await context.request.get(`${origin}/wp-json/spacepress/v1/replies`, { maxRedirects: 0 });
    assert.ok(!(await direct.text()).includes("mara"), "A visitor read the table");

    await inbox.goto(`${origin}/inbox/`);
    await inbox.getByText(typed).first().waitFor();
    assert.equal(await inbox.locator(".inbox li").count(), 1, "The retry stored a second reply");
    assert.ok((await inbox.evaluate(() => document.documentElement.scrollWidth)) <= 390, "The inbox overflows");
    if (slug === "garden") {
      const bed = page.locator('[data-bed="9"]');
      await page.getByText("Bed request saved").waitFor();
      await page.locator('div[data-bed="9"]').waitFor();
      await page.reload();
      await page.getByText("Bed request saved").waitFor();
      await bed.waitFor();
      assert.equal(await bed.evaluate((node) => node.tagName), "DIV");
      const plan = await context.request.get(`${origin}/wp-json/spacepress/v1/actions/bedChanges`);
      const { data } = await plan.json();
      assert.deepEqual(data[8], { number: 9, state: "taken", asked: false });
      assert.equal(data.filter((row) => row.state === "open").length, 4);
    }
    // Entries for a public wall wait for the owner.
    const show = inbox.getByRole("button", { name: "Show on the wall" });
    if (await show.count()) {
      const visitor = await context.newPage();
      await visitor.goto(home, { waitUntil: "networkidle" });
      assert.equal(await visitor.getByText("Mara Lindqvist").count(), 0, "An entry went public unreviewed");
      const refused = await context.request.post(`${origin}/wp-json/spacepress/v1/actions/reviewReply`, {
        data: { id: 1, show: "yes" },
      });
      assert.ok([401, 403].includes(refused.status()), `A visitor could approve: ${refused.status()}`);
      await show.click();
      await inbox.getByRole("button", { name: "Hide" }).waitFor();
      await visitor.reload();
      await visitor.getByText("Mara Lindqvist").first().waitFor();
      assert.ok(!(await visitor.content()).includes(email), "The wall shows an email address");
    }
    const csv = await editor.request.get(`${origin}/inbox/export`);
    assert.equal(csv.status(), 200);
    assert.equal((await csv.text()).split("\r\n").length, 2);
    if (process.env.SHOTS) {
      await page.screenshot({ path: path.join(process.env.SHOTS, `${slug}.png`) });
      await inbox.screenshot({ path: path.join(process.env.SHOTS, `${slug}-inbox.png`) });
    }
    await editor.close();
  } finally {
    await context.close();
    try {
      process.kill(-dev.pid, "SIGTERM");
    } catch {}
  }
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
const queue = slugs.map((slug, index) => [slug, basePort + index]);
let failed = 0;
await Promise.all(
  Array.from({ length: Number(process.env.JOBS ?? 4) }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      try {
        await check(...next, browser);
        console.log(`ok ${next[0]}`);
      } catch (error) {
        failed += 1;
        console.error(`FAILED ${next[0]}\n${error.message}`);
      }
    }
  }),
);
await browser.close();
process.exit(failed ? 1 : 0);

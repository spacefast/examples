#!/usr/bin/env node
// Run one app against disposable local WordPress. See the repository README.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { copyFile, mkdir, mkdtemp, readdir, rm, symlink } from "node:fs/promises";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");
const cli = process.env.SF_CLI ?? require.resolve("spacefast");
const root = resolve(import.meta.dirname, "../..");
const slug = process.argv[2];
assert.match(slug ?? "", /^[a-z0-9-]+$/, "Usage: node scripts/apps/run.mjs <app>");
const app = join(root, slug);
const { flow } = await import(pathToFileURL(join(app, "tests/flow.mjs")));
const home = await mkdtemp(join(tmpdir(), "sf-flow-"));
const studio = join(home, "studio");
const host = "127.0.0.1";
const shots = join(root, ".github/examples", slug);
const errors = [];
const failures = [];

async function freePort() {
  const server = createServer().listen(0, host);
  await once(server, "listening");
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function shot(page, size) {
  assert.ok(["mobile", "desktop", "guide", "login", "help", "article", "registration", "import", "receivables", "dashboard", "retry", "sessions"].includes(size), "Unknown screenshot");
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 1, `${slug} overflows ${size} by ${overflow}px`);
  await mkdir(shots, { recursive: true });
  await page.screenshot({
    path: join(shots, size + ".png"),
    animations: "disabled",
  });
}

// Studio chooses a second port for WordPress before it binds. Serialize that
// startup only. The PHP process releases the file lock if its parent exits.
async function start() {
  const cache = join(import.meta.dirname, "node_modules/.cache/flows");
  await mkdir(cache, { recursive: true });
  const lock = spawn("php", ["-r", `
    $file = fopen($argv[1], 'c');
    if (!flock($file, LOCK_EX)) exit(1);
    echo "ready";
    fgets(STDIN);
  `, join(cache, "startup.lock")]);
  try {
    await Promise.race([
      once(lock.stdout, "data"),
      once(lock, "exit").then(() => { throw new Error("Could not lock Studio startup."); }),
    ]);
    const port = await freePort();
    const started = Date.now();
    console.log(`Starting ${slug} in local WordPress`);
    // Reuse only downloaded tools and distributions, never a site or registration.
    await mkdir(studio);
    for (const dir of ["tools", "cache", "studio/server-files", "studio/php-bin"]) {
      await mkdir(join(cache, dir), { recursive: true });
      await symlink(join(cache, dir), join(home, dir), "dir");
    }
    const dev = spawn(process.execPath, [cli, "dev", "--no-watch", "--host", host, "--port", String(port)], {
      cwd: app,
      env: { ...process.env, SPACEFAST_HOME: home, DEV_CONFIG_DIR: studio, STUDIO_PROCESS_MANAGER_HOME: studio },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let log = "";
    child = dev;
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("Studio startup timed out.")), 300_000);
      const read = (part) => {
        log = (log + part).slice(-6000);
        if (log.includes("Ctrl+C stops everything")) {
          clearTimeout(timeout);
          resolve();
        }
      };
      dev.stdout.on("data", read);
      dev.stderr.on("data", read);
      dev.once("error", reject);
      dev.once("exit", () => {
        clearTimeout(timeout);
        const diagnostic = log.split("\n").filter((line) => !/token|password|secret|dev-pair/i.test(line));
        reject(new Error("sf dev did not start\n" + diagnostic.join("\n")));
      });
    });
    console.log(`Ready ${slug} in ${Math.round((Date.now() - started) / 1000)}s`);
    return `http://${host}:${port}`;
  } finally {
    lock.stdin.end();
  }
}

async function check(browser, origin) {
  const sites = await readdir(join(home, "spacepress-dev"));
  assert.equal(sites.length, 1, "Expected one local site");
  const wordpress = join(home, "spacepress-dev", sites[0], "wordpress");
  if (slug === "client-portal") {
    // Studio's server ignores Apache .htaccess. Store private files outside its document root.
    await copyFile(join(app, "tests/private-storage.php"), join(wordpress, "wp-content/mu-plugins/private-storage.php"));
  }
  const passwords = { member: randomUUID(), other: randomUUID(), editor: randomUUID() };
  const ids = JSON.parse(execFileSync("php", [join(import.meta.dirname, "accounts.php")], {
    cwd: wordpress,
    input: JSON.stringify(passwords),
  }));

  async function visit(role) {
    const page = await browser.newPage({
      baseURL: origin, viewport: { width: 1366, height: 920 }, serviceWorkers: "block", reducedMotion: "reduce",
    });
    page.setDefaultTimeout(15_000);
    // Keep Studio's toolbar out of role selectors and screenshots, including after reloads.
    await page.addInitScript(() => document.addEventListener("DOMContentLoaded", () => {
      const style = document.createElement("style");
      style.textContent = "sp-dev-bar { display: none !important }";
      document.head.append(style);
    }));
    page.on("response", async (response) => {
      const { pathname } = new URL(response.url());
      if (response.status() < 400 || !pathname.startsWith("/wp-json/")) return;
      const problem = await response.json().catch(() => null);
      const code = typeof problem?.code === "string" ? problem.code : "no problem code";
      failures.push(`${role} ${response.request().method()} ${pathname} returned ${response.status()} (${code})`);
    });
    page.on("pageerror", (error) => errors.push(`${role}: ${error.message}`));
    await page.context().route("**/*", (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
    );
    if (role === "admin") {
      const login = await page.request.get("/studio-auto-login?redirect_to=%2F", { maxRedirects: 0 });
      assert.equal(login.status(), 302, "Studio admin login failed");
    } else if (role === "member") {
      await page.goto("/wp-login.php?redirect_to=" + encodeURIComponent(origin + "/"));
      await page.getByRole("heading", { name: /^Sign in to / }).waitFor();
      await page.getByRole("link", { name: "Lost your password?" }).waitFor();
      await page.setViewportSize({ width: 390, height: 844 });
      await shot(page, "login");
      await page.getByLabel("Username or Email Address").fill(role);
      await page.getByLabel("Password", { exact: true }).fill(passwords[role]);
      await page.getByRole("button", { name: "Sign in", exact: true }).click();
      await page.waitForURL(origin + "/");
      await page.setViewportSize({ width: 1366, height: 920 });
    } else if (role !== "guest") {
      await page.request.get("/wp-login.php", { maxRedirects: 0 });
      const login = await page.request.post("/wp-login.php", {
        form: { log: role, pwd: passwords[role], redirect_to: origin + "/", testcookie: "1" },
        maxRedirects: 0,
      });
      assert.equal(login.status(), 302, `Account login failed for ${role}`);
    }
    const response = await page.goto("/");
    assert.equal(response.status(), 200, `${role} could not open ${slug}`);
    const signedIn = await page.locator("[data-signed-in]").getAttribute("data-signed-in");
    assert.equal(signedIn, role === "guest" ? "no" : "yes", `Wrong sign-in state for ${role}`);
    return page;
  }
  // Creating sessions concurrently can lose a login on Studio's SQLite database.
  const page = await visit("admin");
  const member = await visit("member");
  const other = await visit("other");
  const guest = await visit("guest");
  await flow({ page, guest, member, other, origin, shot, ...ids });

  // One read-only ability feeds the admin widget. Check its output against the
  // server-rendered metrics and verify that the role check applies at both boundaries.
  const path = "/wp-json/wp-abilities/v1/abilities/" + slug + "/workspace-summary/run";
  async function summary(viewer) {
    await viewer.goto("/");
    return viewer.evaluate(async (url) => {
      const session = JSON.parse(document.getElementById("wp-script-module-data-@spacepress/client").textContent);
      const response = await fetch(url, { headers: { "X-WP-Nonce": session.nonce } });
      return { status: response.status, output: await response.json() };
    }, path);
  }
  assert.equal((await guest.request.get(path)).status(), 401);
  assert.equal((await summary(member)).status, 403);
  const editor = await visit("editor");
  const metrics = await summary(editor);
  assert.equal(metrics.status, 200);
  const counts = Object.values(metrics.output);
  assert.equal(counts.length, 3);
  assert.ok(counts.every((value) => Number.isSafeInteger(value) && value >= 0));
  assert.ok(counts.some((value) => value > 0), "Expected seeded data in the guide");
  await member.goto("/guide/");
  assert.equal(await member.locator(".workspace-guide dd").count(), 0);
  await page.setViewportSize({ width: 1366, height: 920 });
  await page.goto("/guide/");
  assert.deepEqual(await page.locator(".workspace-guide dd").allTextContents(), counts.map(String));
  await shot(page, "guide");

  const labels = await page.locator(".workspace-guide dt").allTextContents();
  await editor.goto("/wp-admin/new/dashboards/workspace-dashboard");
  const values = editor.locator(".sp-widget__metric-value");
  await values.last().waitFor();
  assert.deepEqual(await editor.locator(".sp-widget__metric-label").allTextContents(), labels);
  assert.deepEqual(await values.allTextContents(), counts.map(String));
  await shot(editor, "dashboard");

  // Follow the keyboard path from the public entry point to editable instructions.
  await guest.goto("/");
  const guide = guest.getByRole("link", { name: "Workspace guide", exact: true });
  await guest.keyboard.press("Tab");
  await guest.keyboard.press("Tab");
  assert.equal(await guide.evaluate((link) => document.activeElement === link), true);
  await guest.keyboard.press("Enter");
  await guest.waitForURL(origin + "/guide/");
  const titles = {
    booking: "Stillroom", projects: "Interval", forms: "Fold", support: "Tandem",
    "client-portal": "Proofroom", invoicing: "Folio", crm: "Orbit CRM",
  };
  await guest.getByRole("heading", { name: titles[slug] + " guide", level: 1, exact: true }).waitFor();
  assert.equal(await guest.locator(".workspace-guide dd").count(), 0);
  await guest.getByRole("link", { name: "Back to workspace", exact: true }).click();
  await guest.waitForURL(origin + "/");
  await guest.locator('[data-signed-in="no"]').waitFor();
  if (slug === "support") {
    const { checkHelp } = await import("../../support/tests/help.mjs");
    await checkHelp({ page, guest, shot });
  }
  assert.deepEqual(errors, [], "Unexpected browser errors");
}

let child;
let browser;
try {
  const origin = await start();
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  await check(browser, origin);
  console.log(`ok ${slug}`);
} catch (error) {
  for (const message of [...errors, ...failures.slice(-10)]) console.error(message);
  throw error;
} finally {
  await browser?.close();
  if (child && child.exitCode === null && child.signalCode === null) {
    child.kill("SIGINT");
    await once(child, "exit");
  }
  await rm(home, { recursive: true, force: true });
}

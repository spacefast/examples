// Run only on a disposable local Studio site. Creates two subscribers and their tasks.
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { randomUUID } from "node:crypto";
const port = Number(process.argv[2]);
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error("Provide the isolated local sf dev port");
const origin = `http://localhost:${port}`;
const browser = await chromium.launch();
const stem = randomUUID().slice(0, 8);
let step = "setup";
const check = (condition, label) => {
  if (!condition) throw new Error("test " + label);
};
async function page() {
  const tab = await browser.newPage({ serviceWorkers: "block" });
  tab.setDefaultTimeout(16000);
  await tab.route("**/*", (route) =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
  );
  return tab;
}
async function auth(tab) {
  await tab.goto(origin);
  const token = await tab.evaluate(() => {
    const n = document.querySelector('input[name="_wpnonce"]')?.value;
    const info = document.querySelector('script[id="wp-script-module-data-@spacepress/client"]');
    return (info ? JSON.parse(info.textContent).nonce : null) ?? n;
  });
  check(!!token, "rendered nonce");
  return async (kind, data, deny = false) => {
    const path = kind === "users" ? "/wp-json/wp/v2/users" : "/wp-json/spacepress/v1/" + kind;
    const reply = await tab.request.fetch(origin + path, {
      method: data ? "POST" : "GET",
      ...(data ? { data } : {}),
      headers: { "X-WP-Nonce": token },
      maxRedirects: 0,
    });
    const parsed = await reply.json().catch(() => ({}));
    if (deny) {
      check([403, 404].includes(reply.status()), "expected denial got " + reply.status());
      return reply.status();
    }

    if (!reply.ok())
      throw Error(
        "test " +
          kind +
          " " +
          reply.status() +
          " " +
          (/^[a-z0-9_]+$/.test(parsed.code) ? parsed.code : "none"),
      );
    return parsed.data ?? parsed;
  };
}
async function create(admin, tag) {
  step = "user " + tag;
  const username = "fixture" + tag + stem,
    password = randomUUID() + randomUUID();
  const created = await admin("users", {
    username,
    password,
    email: username + "@example.invalid",
    roles: ["subscriber"],
  });
  const tab = await page();
  await tab.request.get(origin + "/wp-login.php", { maxRedirects: 0 });
  const login = await tab.request.post(origin + "/wp-login.php", {
    form: {
      log: username,
      pwd: password,
      "wp-submit": "Log In",
      redirect_to: origin + "/",
      testcookie: "1",
    },
    maxRedirects: 0,
  });
  check([302, 303].includes(login.status()), "sign-in " + login.status());
  const request = await auth(tab);
  const me = await request("me");
  check(me.id === created.id && me.role !== "admin", "expected distinct non-admin user");
  return { id: me.id, request, tab };
}
try {
  const adminTab = await page();
  await adminTab.goto(origin);
  const button = adminTab.locator("sp-dev-bar").getByRole("link", { name: "Sign in to edit" });
  const url = new URL(await button.getAttribute("href"), origin);
  check(url.origin === origin, "isolated origin");
  await adminTab.request.get(url.href, { maxRedirects: 0 });
  const admin = await auth(adminTab);
  const a = await create(admin, "a");
  const b = await create(admin, "b");
  check(a.id !== b.id, "two different members");
  step = "board";
  await a.request("actions/setupWorkspace", {});
  const buckets = await a.request("buckets");
  const now = buckets.find((x) => x.slug === "now").id;
  const later = buckets.find((x) => x.slug === "later").id;
  const sharedTitle = "Weekly catchup " + stem,
    privateTitle = "Prepare agenda " + stem;
  step = "A creates tasks";
  const shared = await a.request("actions/createTask", {
    title: sharedTitle,
    visibility: "team",
    recurringDays: 7,
    statusBucket: "now",
  });
  const dep = await a.request("actions/createTask", {
    title: privateTitle,
    visibility: "private",
    statusBucket: "later",
  });
  await a.request("actions/updateTask", {
    id: dep.id,
    title: privateTitle,
    visibility: "private",
    statusBucket: "later",
    pendingBucket: "now",
    blockedBy: shared.id,
  });
  const read = (who, id) => who.request("tasks/" + id);
  step = "read starting state";
  const start = await read(a, dep.id),
    seed = await read(b, shared.id);
  await b.request("tasks/" + dep.id, null, true);
  check(
    start.ownerId === a.id &&
      seed.ownerId === a.id &&
      start.blockedBy === shared.id &&
      start.bucketIds.includes(later) &&
      seed.recurringDays === 7,
    "starting state",
  );
  step = "trash permissions";
  for (const [tab, allowed] of [
    [a.tab, true],
    [b.tab, false],
    [adminTab, true],
  ]) {
    await tab.goto(origin + "/?task=" + shared.id);
    assert.equal(await tab.locator("#edit-title").inputValue(), sharedTitle);
    assert.equal(await tab.getByRole("button", { name: "Trash", exact: true }).count(), allowed ? 1 : 0);
  }
  step = "B completes";
  const res = await b.request("actions/toggleTask", { id: shared.id });
  assert.deepEqual(res, { id: shared.id, completed: true });
  step = "read final state";
  const after = await read(a, dep.id),
    finished = await read(a, shared.id);
  const list = await a.request("tasks");
  const next = list.filter((t) => t.title === sharedTitle && t.id !== shared.id);
  assert.equal(typeof finished.completedAt, "string");
  assert.equal(after.ownerId, a.id);
  assert.equal(after.visibility, "private");
  assert.equal(after.blockedBy, null);
  assert.equal(after.bucketIds.includes(now), true);
  assert.equal(after.bucketIds.includes(later), false);
  await b.request("tasks/" + dep.id, null, true);
  assert.equal(next.length, 1);
  assert.equal(next[0].ownerId, a.id);
  assert.equal(next[0].recurringDays, 7);
  assert.equal(typeof next[0].scheduledAt, "string");
  assert.equal(next[0].completedAt, null);
  step = "a refused edit saves nothing";
  const kept0 = await read(a, dep.id);
  const refused = a.request("actions/updateTask", { id: dep.id, title: privateTitle, blockedBy: next[0].id, notes: "x".repeat(601) });
  await assert.rejects(refused, /test actions\/updateTask 422/);
  assert.equal((await read(a, dep.id)).blockedBy, kept0.blockedBy);

  step = "save a form opened before completion";
  await a.request("actions/updateTask", { id: shared.id, title: sharedTitle, recurringDays: 7 });
  assert.equal((await read(a, shared.id)).recurringDays, 0);

  step = "reopen a repeating task";
  await a.request("actions/toggleTask", { id: shared.id });
  await a.request("actions/toggleTask", { id: shared.id });
  assert.equal((await a.request("tasks")).filter((t) => t.title === sharedTitle).length, 2);

  step = "partial update";
  const secret = "Alarm code " + stem;
  const planTitle = "Plan route " + stem;
  const blocker = await a.request("actions/createTask", { title: "Private blocker " + stem });
  const plan = await a.request("actions/createTask", { title: planTitle, notes: secret });
  const future = new Date(Date.now() + 9 * 86400000).toISOString().slice(0, 10);
  await a.request("actions/updateTask", {
    id: plan.id,
    title: planTitle,
    url: "https://example.com/route",
    assigneeId: a.id,
    scheduledDate: future,
    recurringDays: 3,
    pendingBucket: "later",
    blockedBy: blocker.id,
  });
  const kept = (t) => [t.notes, t.url, t.assigneeId, t.scheduledAt, t.recurringDays, t.pendingBucket, t.blockedBy];
  const before = await read(a, plan.id);
  assert.equal(before.notes, secret);
  assert.equal(before.blockedBy, blocker.id);
  assert.equal(before.scheduledAt.slice(0, 10), future);
  await a.request("actions/updateTask", { id: plan.id, title: planTitle + " v2" });
  assert.deepEqual(kept(await read(a, plan.id)), kept(before));

  step = "clear fields and share";
  await b.request("tasks/" + plan.id, null, true);
  await a.tab.goto(origin + "/?view=all&task=" + plan.id);
  const form = a.tab.locator("form.inspector__card").filter({ has: a.tab.locator("#edit-title") });
  await form.locator('[name="notes"]').fill("");
  await form.locator('[name="url"]').fill("");
  await form.locator("#edit-assignee").selectOption("");
  await form.locator("#edit-visibility").selectOption("team");
  await form.getByRole("button", { name: "Save changes" }).click();
  await a.tab.locator("form.inspector__card").getByText("Changes saved.").waitFor();
  const cleared = await read(b, plan.id);
  assert.deepEqual([cleared.notes, cleared.url, cleared.assigneeId], [null, null, null]);
  assert.equal(cleared.blockedBy, blocker.id);
  for (const path of ["revisions", "revisions/diff?from=1&to=2"]) {
    // Signed in, so a refusal here is about the task and not a missing session.
    assert.equal(await b.request("tasks/" + plan.id + "/" + path, null, true), 404);
  }

  step = "teammate edits a task with a private blocker";
  await b.tab.goto(origin + "/?view=all&task=" + plan.id);
  await b.tab.locator("#edit-title").fill(planTitle + " v3");
  await b.tab.getByRole("button", { name: "Save changes" }).click();
  await b.tab.locator("form.inspector__card").getByText("Changes saved.").waitFor();
  assert.equal((await read(a, plan.id)).blockedBy, blocker.id);

  step = "clear the schedule and blocker";
  await a.tab.goto(origin + "/?view=all&task=" + plan.id);
  await a.tab.locator("#edit-schedule").fill("");
  await a.tab.locator("#edit-recurring").fill("");
  await a.tab.locator("#edit-blocker").selectOption("");
  await a.tab.getByRole("button", { name: "Save changes" }).click();
  await a.tab.locator("form.inspector__card").getByText("Changes saved.").waitFor();
  const open = await read(a, plan.id);
  assert.deepEqual([open.scheduledAt, open.recurringDays, open.blockedBy], [null, 0, null]);

  step = "permalinks";
  const aPerm = await a.tab.goto(origin + "/tasks/" + dep.id + "/");
  const bPerm = await b.tab.goto(origin + "/tasks/" + dep.id + "/");
  const ownHtml = await a.tab.content();
  const deniedHtml = await b.tab.content();
  const bTeam = await b.tab.goto(origin + "/tasks/" + shared.id + "/");

  check(
    aPerm.status() === 200 &&
      bPerm.status() === 404 &&
      bTeam.status() === 200 &&
      ownHtml.includes(privateTitle) &&
      !deniedHtml.includes(privateTitle) &&
      !(await b.tab.content()).includes(privateTitle),
    "permalink role visibility",
  );
  step = "custom status";
  const name = "Review " + stem;
  const column = await a.request("actions/createBucket", { name, kind: "status" });
  await a.tab.goto(origin + "/?view=all&layout=board");
  const board = a.tab.locator(".kanban-col").filter({ has: a.tab.getByText(name, { exact: true }) });
  await board.getByText("+ Add card", { exact: true }).click();
  const card = "Check proofs " + stem;
  await board.getByPlaceholder("Add to " + name + "…").fill(card);
  await board.getByRole("button", { name: "Add", exact: true }).click();
  await board.getByText(card, { exact: true }).first().click();
  assert.equal(await a.tab.locator("#edit-status").inputValue(), column.slug);
  await a.tab.locator("#edit-title").fill(card + " today");
  await a.tab.getByRole("button", { name: "Save changes" }).click();
  await board
    .getByText(card + " today", { exact: true })
    .first()
    .waitFor();
  // The board updates before the save finishes its own page change, which would cancel the click.
  await a.tab.locator("form.inspector__card").getByText("Changes saved.").waitFor();
  await a.tab.getByRole("link", { name: "Full page" }).click();
  await a.tab.waitForURL("**/tasks/**");
  await a.tab.getByRole("link", { name, exact: true }).click();
  await a.tab.waitForURL((url) => url.searchParams.get("bucket") === column.slug);
  await a.tab
    .getByText(card + " today", { exact: true })
    .first()
    .waitFor();

  assert.equal(await a.tab.locator('.quick-add [name="statusBucket"]').inputValue(), column.slug);
  console.log("Task access, trash permissions, blocker release, recurrence, partial edits and custom columns passed.");
} catch (error) {
  if (error instanceof assert.AssertionError) throw error;
  console.log("failed at", step, error.message.startsWith("test ") ? error.message.slice(0, 90) : error.name);
  process.exitCode = 1;
} finally {
  await browser.close();
}

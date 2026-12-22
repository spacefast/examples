import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const port = Number(process.argv[2]);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error("Start sf dev, then run node tests/smoke-todo.mjs PORT. This adds a private local task.");
  process.exit(2);
}

const { chromium } = await import("@playwright/test");
const origin = `http://localhost:${port}`;
const browser = await chromium.launch();
const title = `Scout the riverside route ${randomUUID().slice(0, 8)}`;
const subtask = "Check the ferry schedule";

try {
  const editor = await browser.newPage({ serviceWorkers: "block" });
  const visitor = await browser.newPage({ serviceWorkers: "block" });
  for (const page of [visitor, editor]) {
    await page.route("**/*", (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
    );
  }
  await editor.goto(origin);
  const localSignIn = editor.locator("sp-dev-bar").getByRole("link", { name: "Sign in to edit" });
  const signIn = new URL(await localSignIn.getAttribute("href"), origin);
  assert.equal(signIn.origin, origin);
  await editor.request.get(signIn.href, { maxRedirects: 0 });
  await editor.reload();
  const setup = editor.getByRole("button", { name: "Set up board" });
  if (process.argv.includes("--expect-seed")) {
    assert.equal(await setup.count(), 0, "Expected sf dev to load the board from content/buckets");
  } else if (await setup.count()) {
    await setup.click();
  }

  await editor.locator("#quick-add-title").fill(title);
  assert.equal(await editor.getByLabel("Visibility", { exact: true }).inputValue(), "private");
  await editor.getByRole("button", { name: "Add task", exact: true }).click();
  await editor.getByText(title, { exact: true }).first().waitFor();
  await editor.keyboard.press("j");
  const help = editor.getByRole("button", { name: /Shortcuts/ });
  await help.press("Enter");
  await editor.getByRole("dialog", { name: "Keyboard shortcuts" }).waitFor();
  await editor.keyboard.press("Escape");
  await editor.getByText(title, { exact: true }).first().click();
  const input = editor.getByPlaceholder("Add a subtask…");
  await input.fill(subtask);
  const endpoint = "**/abilities/todo/add-checklist-item/run*";
  const request = editor.waitForRequest(endpoint);
  const release = Promise.withResolvers();
  await editor.route(
    endpoint,
    async (route) => {
      await release.promise;
      await route.continue();
    },
    { times: 1 },
  );
  await input.press("Enter");
  await request;
  try {
    await editor.locator(".checklist-add__input[readonly]").waitFor();
  } finally {
    release.resolve();
  }
  await editor.getByRole("button", { name: subtask, exact: true }).waitFor();
  assert.equal(await input.isEditable(), true);
  await editor.getByRole("button", { name: subtask, exact: true }).click();
  await editor.getByRole("button", { name: subtask, pressed: true, exact: true }).waitFor();
  await editor.getByRole("link", { name: "Full page" }).click();
  await editor.waitForURL("**/tasks/**");
  assert.match(new URL(editor.url()).pathname, /^\/tasks\/\d+\/?$/);
  await editor.reload();
  await editor.getByRole("button", { name: subtask, pressed: true, exact: true }).waitFor();

  const denied = await visitor.goto(editor.url());
  assert.equal(denied.status(), 404);
  assert.equal((await denied.text()).includes(title), false);
  await visitor.goto(origin);
  await visitor.getByText("Your tasks", { exact: true }).waitFor();
  assert.equal((await visitor.content()).includes(title), false);

  await editor.goto(origin + "/?view=all&layout=board");
  const card = editor.locator(".kanban-card").filter({ hasText: title });
  const later = editor.locator(".kanban-col").filter({ has: editor.getByText("Later", { exact: true }) });
  await card.dragTo(later.locator("header"), { sourcePosition: { x: 6, y: 6 } });
  await later.getByText(title, { exact: true }).waitFor();
  await editor.goto(origin + "/?view=later");
  await editor.getByText(title, { exact: true }).first().waitFor();
  console.log("Private task, checklist, signed-out access and board move passed.");
} finally {
  await browser.close();
}

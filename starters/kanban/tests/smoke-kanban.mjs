import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const port = Number(process.argv[2]);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.log(`Start sf dev, then run these commands from the board directory.
This check adds a local task. Replace PORT with the number in the local URL.

pnpm --dir tests add -D @playwright/test
pnpm --dir tests exec playwright install chromium
node tests/smoke-kanban.mjs PORT`);
  process.exit(process.argv[2] === "--help" ? 0 : 2);
}

const { chromium } = await import("@playwright/test");
const origin = `http://localhost:${port}`;
const browser = await chromium.launch();

async function openBoard(editable) {
  const page = await browser.newPage({ serviceWorkers: "block" });
  await page.route("**/*", (route) =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
  );
  // Capture what the browser would offer an agent. The handlers run against real WordPress.
  await page.addInitScript(() => {
    window.tools = new Map();
    Object.defineProperty(document, "modelContext", {
      value: {
        registerTool(tool, { signal }) {
          window.tools.set(tool.name, tool);
          signal.addEventListener("abort", () => window.tools.delete(tool.name));
        },
      },
    });
  });
  await page.goto(origin);
  const localSignIn = page.locator("sp-dev-bar").getByRole("link", { name: "Sign in to edit" });
  await localSignIn.waitFor();
  if (editable) await localSignIn.click();
  await page.waitForFunction(
    (canEdit) => window.tools.has(canEdit ? "addTask" : "listTasks"),
    editable,
  );
  return page;
}

try {
  const [editor, viewer] = await Promise.all([openBoard(true), openBoard(false)]);
  assert.deepEqual(await viewer.evaluate(() => [...window.tools.keys()]), ["listTasks"]);
  assert.deepEqual(await viewer.evaluate(() => window.tools.get("listTasks").annotations), {
    readOnlyHint: true,
    consequentialHint: false,
    destructiveHint: false,
  });
  assert.deepEqual(await editor.evaluate(() => window.tools.get("moveTask").annotations), {
    readOnlyHint: false,
    consequentialHint: true,
    destructiveHint: false,
  });

  const title = `Book the studio ${randomUUID()}`;
  const input = editor.getByRole("textbox", { name: "Task title" });
  await input.fill(title);
  const write = editor.waitForResponse((response) =>
    new URL(response.url()).pathname.endsWith("/add-task/run"),
  );
  await input.press("Enter");
  const saved = await write;
  assert.equal(saved.status(), 200);
  const card = editor.getByText(title, { exact: true });
  await card.dragTo(editor.getByRole("region", { name: "Doing" }));
  await viewer.getByRole("region", { name: "Doing" }).getByText(title).waitFor({ timeout: 45_000 });

  const row = await viewer.evaluate(async (name) => {
    const tasks = await window.tools.get("listTasks").execute({});
    return tasks.find((task) => task.title === name);
  }, title);
  assert.equal(row.stage, "doing");
  const denied = await viewer.request.post(saved.url(), {
    data: { input: { title: "Viewer write" } },
    maxRedirects: 0,
  });
  assert.ok([401, 403].includes(denied.status()), `Viewer write returned ${denied.status()}`);

  await input.fill("Unsaved draft");
  await editor.evaluate(
    (id) => window.tools.get("moveTask").execute({ id, stage: "done" }),
    row.id,
  );
  await editor.getByRole("region", { name: "Done" }).getByText(title).waitFor();
  assert.equal(await input.inputValue(), "Unsaved draft");
  // The tool is still registered in the open tab after the editor loses their session.
  await editor.context().clearCookies();
  const [refused] = await Promise.all([
    editor.waitForResponse((response) =>
      new URL(response.url()).pathname.endsWith("/move-task/run"),
    ),
    assert.rejects(
      editor.evaluate((id) => window.tools.get("moveTask").execute({ id, stage: "todo" }), row.id),
    ),
  ]);
  assert.ok([401, 403].includes(refused.status()), `Signed-out move returned ${refused.status()}`);
  await viewer.reload();
  await viewer.getByRole("region", { name: "Done" }).getByText(title).waitFor();
  console.log(
    "The viewer saw the move. The draft survived. Both unauthorized writes failed and the task stayed done.",
  );
} finally {
  await browser.close();
}

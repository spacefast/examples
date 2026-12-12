import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { test } from "node:test";
import { promisify } from "node:util";
import { loadTools } from "./catalog.mjs";
import { groupNames, preview } from "./explore.mjs";

test("anonymous discovery keeps the two runtime catalogs distinct", async (t) => {
  // A developer can run this from a shell where sf is already signed in.
  process.env.SPACEFAST_TOKEN = "unused-test-token";
  const requests = [];
  t.mock.method(globalThis, "fetch", async () => {
    requests.push("unexpected fetch");
    throw new Error("Offline test");
  });

  const hosted = await loadTools("hosted");
  const local = await loadTools("local");
  assert.deepEqual(requests, []);

  const groups = groupNames(hosted, local);
  assert.ok(groups.both.includes("listSpaces"));
  assert.ok(groups["device-only"].includes("search_connector_tools"));
  assert.ok(groups["hosted-only"].includes("get-design-import-job-status"));
  // An app helper appears in tools/list but is outside the agent catalog.
  assert.ok(!Object.values(groups).flat().includes("read_execution_approval"));

  const listSpaces = hosted.find((tool) => tool.name === "listSpaces");
  assert.deepEqual(preview(listSpaces, '{"limit":1}'), {
    name: "listSpaces",
    arguments: { limit: 1 },
  });
  assert.throws(() => preview(listSpaces, '{"limit":0}'), /arguments\/limit/);
  assert.throws(() => preview(listSpaces, '{"limit":"1"}'), /integer/);
  assert.throws(
    () => preview(listSpaces, '{"unknown":true}'),
    /additional properties/,
  );
  assert.throws(() => preview(listSpaces, "{"), /JSON object/);

  const search = local.find((tool) => tool.name === "search_connector_tools");
  assert.deepEqual(preview(search, '{"action":"search"}'), {
    name: "search_connector_tools",
    arguments: { action: "search" },
  });
  assert.throws(() => preview(search, "{}"), /action/);
});

const cli = (...args) =>
  promisify(execFile)(process.execPath, ["explore.mjs", ...args], {
    cwd: import.meta.dirname,
    env: {},
  });

test("the CLI prints the actual tool metadata", async () => {
  const { stdout } = await cli("local", "search_connector_tools");
  const tool = JSON.parse(stdout);
  assert.equal(tool.runtime, "local");
  assert.match(tool.description, /connector/i);
  assert.deepEqual(tool.requiredScopes, ["connectors:read"]);
  assert.deepEqual(tool.inputSchema.required, ["action"]);
});

test("the CLI refuses an On-Device tool in Hosted MCP", async () => {
  await assert.rejects(cli("hosted", "search_connector_tools"), {
    code: 1,
    stdout: "",
    stderr: /No tool .* in the hosted catalog/,
  });
});

test("the directory lists every discoverable tool once with its runtime and HTTP reference", async () => {
  const { stdout } = await promisify(execFile)(
    process.execPath,
    ["reference.mjs"],
    {
      cwd: import.meta.dirname,
      env: {},
    },
  );
  const tools = groupNames(await loadTools("hosted"), await loadTools("local"));
  const rows = stdout.split("\n").filter((line) => line.startsWith("| `"));
  const expected = Object.values(tools).flat().sort();
  assert.deepEqual(rows.map((line) => line.split("`")[1]).sort(), expected);
  const find = (name) =>
    rows.find((line) => line.startsWith("| `" + name + "` |"));
  assert.match(
    find("listSpaces"),
    /\/api\/reference\/spaces\/listspaces\) \| Both \|/,
  );
  assert.match(find("search_connector_tools"), /\| On-Device \| `action` \|/);
  assert.match(find("get-design-import-job-status"), /\| Hosted \|/);
});

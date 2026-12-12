import { readFile } from "node:fs/promises";
import api from "@spacefast/sdk/openapi.json" with { type: "json" };
import { loadTools } from "./catalog.mjs";

// Use the SDK version installed with the server so operation names and paths
// track the release. Tools without a public HTTP counterpart stay unlinked.
const { dependencies } = JSON.parse(
  await readFile(new URL("./package.json", import.meta.url), "utf8"),
);
const version = dependencies["@spacefast/mcp"];
if (version !== dependencies["@spacefast/sdk"])
  throw new Error("Pin the SDK and MCP server to the same release.");
const operations = new Map();
for (const item of Object.values(api.paths)) {
  for (const op of Object.values(item)) {
    if (op.operationId && op.tags?.[0]) operations.set(op.operationId, op);
  }
}
const tools = async (runtime) =>
  new Map((await loadTools(runtime)).map((tool) => [tool.name, tool]));
const local = await tools("local");
const hosted = await tools("hosted");
const names = [...new Set([...local.keys(), ...hosted.keys()])].sort((a, b) =>
  a.localeCompare(b, "en"),
);
const rows = new Map();
const code = (value) => "`" + value + "`";
function required(tool) {
  return (tool.inputSchema.required || []).map(code).join(", ") || "—";
}
function tidy(title) {
  return title
    .replace(/\s+/g, " ")
    .replace(/\|/g, "\\|")
    .replace(/\bDns\b/g, "DNS")
    .replace(/\bApi\b/g, "API")
    .replace(/\bspace(s?)\b/g, "Space$1")
    .replace(/^./, (c) => c.toUpperCase());
}
for (const name of names) {
  const onDevice = local.get(name);
  const remote = hosted.get(name);
  const tool = remote ?? onDevice;
  const operation = operations.get(name);
  const tag = operation?.tags[0];
  const title = tidy(operation?.summary || tool.title || name);
  const link = tag
    ? `[${title}](/api/reference/${tag.toLowerCase()}/${name.toLowerCase()})`
    : title;
  const group =
    tag ??
    (/domain/i.test(name)
      ? "Domains"
      : /space|showand[tT]ell/i.test(name)
        ? "Space tools"
        : "Client tools");
  const runtime = remote && onDevice ? "Both" : remote ? "Hosted" : "On-Device";
  const inputs =
    remote && onDevice && required(remote) !== required(onDevice)
      ? "Hosted " + required(remote) + ", On-Device " + required(onDevice)
      : required(tool);
  const row = `| ${code(name)} | ${link} | ${runtime} | ${inputs} |`;
  if (!rows.has(group)) rows.set(group, []);
  rows.get(group).push(row);
}
console.log(`---
title: MCP tools
description: Check which server offers a tool, find required arguments, and open the matching API reference.
---

Use this directory to choose a tool. Before sending a request, call \`tools/list\` on your connection and check its \`inputSchema\` and required scopes. Follow \`nextCursor\` when the server returns another page. Your client, account, toolsets, and permissions can change which tools appear.

**Hosted** includes \`sf mcp proxy\`. **On-Device** means \`sf mcp\` runs locally. [Choose a connection](/agents/mcp-server#choose-a-connection) or [compare the CLI, HTTP, MCP, and SDK examples](/reference#follow-one-operation-across-interfaces).

## Try a read

Send these parameters to \`tools/call\` to list up to five Spaces accessible through a team. Check the returned Space ID before using it in another call.

\`\`\`json
{
  "name": "listSpaces",
  "arguments": {
    "via": "team",
    "limit": 5
  }
}
\`\`\`

For a connected service, [find the account and describe its operation](/connectors#inspect-a-connected-tool) with \`search_connector_tools\` before executing it. For a paused operation, [resume the saved execution](/agents/mcp-server#approvals).

## Find a tool

This directory covers the default client in \`@spacefast/mcp ${version}\`. Links open the HTTP operation for fields and responses. Pass MCP arguments by name. A dash means the schema has no unconditional top-level requirement. A tool can still require one of several inputs, such as files or an upload ID for \`publish\`.`);
for (const [group, entries] of [...rows].sort(([a], [b]) =>
  a.localeCompare(b, "en"),
)) {
  console.log(`\n### ${group}

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
${entries.join("\n")}`);
}

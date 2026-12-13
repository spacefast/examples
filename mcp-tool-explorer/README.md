# Explore Spacefast MCP tools offline

Find out which tools your agent can use with Hosted or On-Device MCP, inspect
their inputs and check a proposed call. The explorer uses the published
`@spacefast/mcp` 0.17.0 package. It runs locally without a Spacefast login
and never sends a tool call.

## Preview a call

Use Node.js 22.19 or later. Run these commands from this directory. Only the
install needs access to npm.

```sh
npm ci
node explore.mjs hosted listSpaces
```

Look at `inputSchema.properties.limit`. This tool takes a page size from 1 to
100. Ask for the first page with one Space.

```sh
node explore.mjs hosted listSpaces '{"limit":1}'
```

The result is the `params` object for an MCP `tools/call` request.

```json
{
  "name": "listSpaces",
  "arguments": {
    "limit": 1
  }
}
```

Try `'{"limit":0}'` instead. The command exits with status 1 and identifies
`arguments/limit` on standard error. Use sample values only. Your shell may
save arguments in its history and the preview prints them back to you.

## Choose a connection

The explorer calls On-Device MCP `local`, matching the package. A client
using `sf mcp proxy` connects to Hosted MCP.

| Command | What to look for |
| --- | --- |
| `node explore.mjs list both` | Shared tools such as `listSpaces` |
| `node explore.mjs list device-only` | `search_connector_tools` for connected services |
| `node explore.mjs list hosted-only` | Claude Design tools such as `get-design-import-job-status` |
| `node explore.mjs list` | All three groups as JSON |

Inspect the On-Device connector tool, then prepare a search.

```sh
node explore.mjs local search_connector_tools
node explore.mjs local search_connector_tools '{"action":"search"}'
```

The description explains how to select a service. The input schema requires
`action` and the tool advertises `connectors:read`. Try the same command with
`hosted` to see the unavailable-tool error. To run a real search you need
On-Device MCP and a team with Connectors access.

## Reuse the catalog

Save this snippet as `names.mjs` next to [catalog.mjs](./catalog.mjs) and run
`node names.mjs` to find Hosted MCP tools with a given scope.

```js
import { loadTools } from "./catalog.mjs";

const tools = await loadTools("hosted");
for (const tool of tools) {
  if (tool._meta["spacefast/requiredScopes"].includes("teams:read")) {
    console.log(tool.name);
  }
}
```

`loadTools("hosted")` and `loadTools("local")` return sorted arrays of MCP
tool objects. An in-memory client reads every page of `tools/list` and keeps
names in `mcpToolNamesForRuntime(runtime)`. This leaves out app-only helpers
and tools hidden during anonymous discovery. The explorer uses an anonymous
hosted request context during startup so discovery ignores your shell's token
and any linked checkout. The server still advertises the runtime you select.

[explore.mjs](./explore.mjs) checks arguments against the advertised JSON
Schema with Ajv. A valid preview tells you the input fits that schema. A
connected server also checks account permissions, team features and approvals.
An empty `requiredScopes` array alone doesn't guarantee access. Check
`tools/list` on your own connection before acting.

Run `npm test` to check offline discovery, runtime differences, validation
and CLI output.

## Export the tool directory

```sh
node reference.mjs > mcp-tools.md
```

[reference.mjs](./reference.mjs) combines both catalogs and joins tool names
to the matching SDK's OpenAPI operation IDs. A linked row takes you to the
HTTP request and response. For MCP, read the tool schema before sending
arguments. The table shows only top-level required fields. Conditional fields
and approval steps still depend on the operation. When upgrading, pin both
packages to the same release, run the tests and review the generated changes.

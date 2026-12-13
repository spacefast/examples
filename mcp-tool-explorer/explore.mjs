import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { loadTools } from "./catalog.mjs";

const usage = `Usage:
  node explore.mjs list [hosted-only|device-only|both]
  node explore.mjs <hosted|local> <tool> [JSON arguments]

Examples:
  node explore.mjs hosted listSpaces
  node explore.mjs local search_connector_tools '{"action":"search"}'

local means On-Device MCP. Arguments produce a preview only.`;

const ajv = new Ajv2020({
  // The server also supplies a pattern for its custom starts_with format.
  formats: { starts_with: true },
  strict: false,
});
addFormats(ajv);

export function groupNames(hostedTools, localTools) {
  const hosted = new Set(hostedTools.map((tool) => tool.name));
  const local = new Set(localTools.map((tool) => tool.name));
  return {
    "hosted-only": [...hosted.difference(local)],
    "device-only": [...local.difference(hosted)],
    both: [...hosted.intersection(local)],
  };
}

export function preview(tool, raw) {
  let args;
  try {
    args = JSON.parse(raw);
  } catch {
    throw new Error('Pass a JSON object, for example \'{"limit":1}\'.');
  }
  const validate = ajv.compile(tool.inputSchema);
  if (!validate(args)) {
    const reason = ajv.errorsText(validate.errors, { dataVar: "arguments" });
    throw new Error(`Invalid arguments for ${tool.name}. ${reason}`);
  }
  // These are MCP tools/call params. The explorer never sends them.
  return { name: tool.name, arguments: args };
}

async function run([runtime, name, raw, ...extra]) {
  if (runtime === "list") {
    const filters = ["hosted-only", "device-only", "both"];
    if (raw !== undefined || (name !== undefined && !filters.includes(name))) {
      throw new Error(usage);
    }
    const groups = groupNames(await loadTools("hosted"), await loadTools("local"));
    return name === undefined ? groups : groups[name];
  }

  if (!name || extra.length || !["hosted", "local"].includes(runtime)) {
    throw new Error(usage);
  }
  const tools = await loadTools(runtime);
  const tool = tools.find((entry) => entry.name === name);
  if (!tool) {
    throw new Error(`No tool "${name}" in the ${runtime} catalog. Try node explore.mjs list.`);
  }
  if (raw !== undefined) return preview(tool, raw);
  return {
    runtime,
    name,
    description: tool.description,
    requiredScopes: tool._meta["spacefast/requiredScopes"],
    oauthScopeSets: tool._meta["spacefast/oauthScopeSets"],
    inputSchema: tool.inputSchema,
  };
}

if (import.meta.main) {
  const argv = process.argv.slice(2);
  if (argv[0] === "--help") {
    console.log(usage);
  } else {
    try {
      console.log(JSON.stringify(await run(argv), null, 2));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}

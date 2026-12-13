import { mkdtemp, readdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

// sf dev compiles the app without importing sync files. Seed only its local SQLite site.
const home = process.env.SPACEFAST_HOME;
if (!home) throw new Error("Start sf dev with a fresh SPACEFAST_HOME first.");
const projects = join(home, "spacepress-dev");
const sites = await readdir(projects);
if (sites.length !== 1) throw new Error("Expected one disposable WordPress site.");
const wp = join(projects, sites[0], "wordpress");
const owner = JSON.parse(await readFile(join(projects, sites[0], "owner.json")));
if (owner.app !== "workshop-updates")
  throw new Error("Expected the Workshop updates project.");
const output = await mkdtemp(join(tmpdir(), "workshop-updates-"));
for (const [collection, folder] of [
  ["topics", "tags"],
  ["changes", "changes"],
]) {
  const records = [];
  // Insert in a stable order so same-day updates get predictable relative IDs.
  for (const name of (await readdir(`content/${folder}`)).sort()) {
    if (!name.endsWith(".json")) continue;
    const path = `content/${folder}/${name}`;
    const { uid, ...fields } = JSON.parse(await readFile(path));
    records.push({ uid, path, fields, body: null });
  }
  await writeFile(
    join(output, collection + ".json"),
    JSON.stringify({ collection, format: "json", records }),
  );
}
execFileSync(
  "sf",
  ["wp", "--no-json", "--local", "--path", wp, "spacepress", "seed", "--records=" + output],
  { stdio: "inherit" },
);

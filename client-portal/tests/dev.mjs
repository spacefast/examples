#!/usr/bin/env node
// Run Studio locally with the same out-of-root private storage as the browser test.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { copyFile, mkdir, readFile, readdir } from "node:fs/promises";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";

const root = resolve(import.meta.dirname, "..");
const project = createHash("sha256").update(root).digest("hex").slice(0, 16);
const home = join(homedir(), ".spacefast", "proofroom-local", project);
await mkdir(home, { recursive: true, mode: 0o700 });
const [command, ...args] = process.env.SF_CLI
  ? [process.execPath, process.env.SF_CLI]
  : ["pnpm", "dlx", "spacefast@0.19.0"];
const child = spawn(command, [...args, "dev", "--host", "127.0.0.1", ...process.argv.slice(2)], {
  cwd: root,
  env: { ...process.env, SPACEFAST_HOME: home },
  stdio: ["inherit", "pipe", "pipe"],
});

async function installStorage() {
  const sites = join(home, "spacepress-dev");
  const names = await readdir(sites);
  if (names.length !== 1) throw new Error("Expected one isolated SpacePress development site.");
  const site = join(sites, names[0]);
  const owner = JSON.parse(await readFile(join(site, "owner.json"), "utf8"));
  if (owner.app !== "client-portal") throw new Error("Expected the client-portal app.");
  await copyFile(
    join(import.meta.dirname, "private-storage.php"),
    join(site, "wordpress/wp-content/mu-plugins/private-storage.php"),
  );
  console.log("Proofroom private storage ready.");
}

let output = "";
let started = false;
function onOutput(chunk) {
  if (started) return;
  output = (output + chunk).slice(-2000);
  if (!output.includes("Ctrl+C stops everything")) return;
  started = true;
  installStorage().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
    child.kill("SIGINT");
  });
}
child.stdout.pipe(process.stdout);
child.stderr.pipe(process.stderr);
child.stdout.on("data", onOutput);
child.stderr.on("data", onOutput);
for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => child.kill(signal));
const [code] = await once(child, "exit");
process.exitCode ??= code ?? 0;

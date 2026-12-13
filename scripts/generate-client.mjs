// Run through npm run generate from a frontend project. The framework compiler
// needs the app sources that the Spacefast CLI derives from spacefast.config.ts.
import { execFileSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";

const scratch = await mkdtemp(join(tmpdir(), "spacefast-types-"));
try {
  const bundle = join(scratch, "app.tgz");
  execFileSync("npx", [
    "--yes", "spacefast@0.17.0", "build", "--skip-install", "--skip-build",
    "--output", bundle, "--no-stream",
  ], { stdio: "inherit" });

  const source = execFileSync("tar", ["-xOf", bundle, "./.spacepress-source/app.spacepress.json"], {
    maxBuffer: 16 * 1024 * 1024,
  });
  const { files } = JSON.parse(source.toString());
  for (const [name, content] of Object.entries(files)) {
    const target = join(scratch, name);
    if (relative(scratch, target).startsWith("..")) throw new Error("Invalid source path");
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content);
  }

  execFileSync("spacepress", ["build", scratch], { stdio: "inherit" });
  const client = "sp/_generated/client";
  await mkdir(client, { recursive: true });
  for (const file of ["schema.ts", "types.ts"]) {
    await copyFile(join(scratch, client, file), join(client, file));
  }
} finally {
  await rm(scratch, { recursive: true, force: true });
}

import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  appendFileSync,
  cpSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

test("a lazy view edit reuses the React and readings chunks", (t) => {
  const root = mkdtempSync(join(tmpdir(), "relay-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const file of ["index.html", "build.mjs", "tsconfig.json", "package.json", "src"]) {
    cpSync(file, join(root, file), { recursive: true });
  }
  symlinkSync(resolve("node_modules"), join(root, "node_modules"), "junction");
  function build() {
    execFileSync("bun", ["build.mjs"], { cwd: root });
    const output = join(root, "dist");
    return new Map(
      readdirSync(output).map((path) => [
        path,
        createHash("sha256")
          .update(readFileSync(join(output, path)))
          .digest("hex"),
      ]),
    );
  }
  const first = build();
  assert.deepEqual(build(), first);
  appendFileSync(join(root, "src/Trend.tsx"), '\ndocument.title = "Daily readings";\n');
  const next = build();
  assert.notEqual(next.get("index.html"), first.get("index.html"));
  const scripts = [...next].filter(([path]) => path.endsWith(".js"));
  const reused = scripts.filter(([path, hash]) => first.get(path) === hash);
  assert.equal(reused.length, 2);
  assert.ok(scripts.length > reused.length);
});

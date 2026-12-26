import { mkdir, rm } from "node:fs/promises";
import { join } from "node:path";

// Extra entries make React DOM and the public readings shared chunks. A chart
// edit can then change the entry's lazy import without repackaging either.
const result = await Bun.build({
  entrypoints: ["./index.html", "./src/readings.ts", import.meta.resolveSync("react-dom/client")],
  target: "browser",
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  minify: true,
  splitting: true,
});

await rm("dist", { recursive: true, force: true });
await mkdir("dist");
for (const file of result.outputs) {
  // Bun labels the HTML entry and its generated module with the HTML loader.
  // Keep their dependencies, but leave the two unused entry stubs out of dist.
  if (file.kind === "entry-point" && file.loader !== "html") continue;
  await Bun.write(join("dist", file.path), file);
}

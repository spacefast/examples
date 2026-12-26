// Run from the examples checkout. Only public catalog fields go into the app.
import { readFile, writeFile } from "node:fs/promises";

const read = async (path) =>
  JSON.parse(await readFile(new URL("../" + path, import.meta.url), "utf8"));
const { entries } = await read("catalog.json");
const items = [];
const names = new Set();
for (const { kind, slug, title, summary, directory } of entries) {
  if (kind === "addition") continue; // Needs an existing app.
  let space = kind === "starter" ? "starter-" + slug : slug;
  let liveUrl = "";
  if (kind === "recipe") {
    const meta = await read("recipes/" + slug + "/meta.json");
    space = meta.publish_slug ?? slug;
    liveUrl = meta.live_url;
    if (
      !["space.fast", "view.fast"].some((host) => liveUrl === "https://" + space + "." + host + "/")
    ) {
      throw new Error("Unexpected preview URL for " + slug);
    }
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(space) || names.has(space)) {
    throw new Error("Invalid or duplicate remix name " + space);
  }
  names.add(space);
  items.push({ space, kind, title, summary, directory, liveUrl });
}
await writeFile(
  new URL("sp/catalog.generated.ts", import.meta.url),
  "export const catalog = " + JSON.stringify(items, null, 2) + ";\n",
);

#!/usr/bin/env bun
// Each example is published and copied as its own folder, so it can't import from outside it.
// This copies the code they have in common from shared/ into every example that uses it,
// and writes the links at the top of every example's README.
//
//   bun scripts/sync-shared.mjs

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

export async function sharedCopies() {
  const read = (name) => Bun.file(path.join(root, "shared", name)).text();
  const [reply, notice, csv, inbox, stage] = await Promise.all(
    ["save-reply.js", "example-notice.js", "csv.ts", "inbox.css", "stage-app.mjs"].map(read),
  );
  const copies = new Map();
  for (const slug of readdirSync(path.join(root, "recipes")).sort()) {
    const site = `recipes/${slug}/site`;
    const has = (file) => existsSync(path.join(root, site, file));
    const bundled = has("src");
    const saves = has("sp/replies.ts");
    if (saves) {
      // The notice is in the same file as the code that saves, so a page can't save without it.
      // Pages without a build load it as a plain script, where export is a syntax error.
      copies.set(
        `${site}/${bundled ? "src/lib" : "public"}/save-reply.js`,
        `${bundled ? reply : reply.replaceAll(/^export /gm, "")}\n${notice}`,
      );
      copies.set(`${site}/sp/csv.ts`, csv);
      copies.set(`${site}/sp/app/inbox/inbox.css`, inbox);
    }
    // Its comments have their own saving code.
    if (slug === "astro-zero") copies.set(`${site}/src/lib/example-notice.js`, notice);
    const build = has("package.json") && readFileSync(path.join(root, site, "package.json"), "utf8");
    if (build && build.includes("scripts/stage-app.mjs")) copies.set(`${site}/scripts/stage-app.mjs`, stage);
  }
  return copies;
}

const remixUrl = (space) =>
  `https://my.spacefast.com/new?git=${encodeURIComponent(`https://git.spacefast.com/spacefast-examples/${space}`)}`;

/** Every example's README opens with the same links, on the line below its title. */
export async function readmes() {
  const pages = new Map();
  const add = async (directory, live, space, prompt) => {
    const file = `${directory}/README.md`;
    if (!existsSync(path.join(root, file))) return;
    const links = [`[Open the live site](${live})`, `[remix it](${remixUrl(space)})`];
    if (prompt) links.push("[start from the prompt](./prompt.md)");
    const line = `${links.slice(0, -1).join(", ")} or ${links.at(-1)}.`;
    const [title, ...rest] = (await Bun.file(path.join(root, file)).text()).split("\n");
    // Only the generated links are replaced. Words added after them become their own paragraph.
    const generated = /^\[Open the live site\]\([^)\n]*\)(, \[remix it\]\([^)\n]*\))? or \[(remix it|start from the prompt)\]\([^)\n]*\)\.[^\S\n]*\n*/;
    const body = rest.join("\n").replace(/^\n+/, "").replace(generated, "");
    pages.set(file, `${title}\n\n${line}\n\n${body}`);
  };
  for (const slug of readdirSync(path.join(root, "recipes")).sort()) {
    const meta = Bun.file(path.join(root, "recipes", slug, "meta.json"));
    if (!(await meta.exists())) continue;
    const { live_url, publish_slug = slug } = await meta.json();
    await add(`recipes/${slug}`, live_url, publish_slug, true);
  }
  const spaces = await Bun.file(path.join(root, "spaces.json")).json();
  for (const [directory, space] of Object.entries(spaces)) {
    await add(directory, `https://${space}.space.fast/`, space, false);
  }
  return pages;
}

if (import.meta.main) {
  for (const [file, text] of [...(await sharedCopies()), ...(await readmes())]) await Bun.write(path.join(root, file), text);
}

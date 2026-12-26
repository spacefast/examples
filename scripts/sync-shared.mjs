#!/usr/bin/env bun
// Each example is published and copied as its own folder, so it can't import from outside it.
// This copies the code they have in common from shared/ into every example that uses it.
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
  // Keep the SpacePress session, React mount and guide usable in a standalone copy.
  const apps = ["booking", "client-portal", "crm", "forms", "invoicing", "projects", "support"];
  for (const file of [
    "browser/client.ts", "sp/components/Workspace.tsx", "sp/app/access.css",
    "sp/app/guide/layout.tsx", "sp/app/guide/guide.css",
  ]) {
    const source = await read("workspace/" + file);
    for (const app of apps) {
      const upload = app === "client-portal" && file === "browser/client.ts"
        ? "\n" + await read("workspace/browser/upload.ts") : "";
      copies.set(app + "/" + file, source + upload);
    }
  }
  return copies;
}

if (import.meta.main) {
  for (const [file, text] of await sharedCopies()) await Bun.write(path.join(root, file), text);
}

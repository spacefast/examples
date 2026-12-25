#!/usr/bin/env bun

import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import path from "node:path";

const [slug, inputDir] = process.argv.slice(2);
if (!slug || !inputDir) {
  throw new Error("Usage: bun scripts/validate-publish-dir.mjs <slug> <publish-directory>");
}

// A site with server code keeps its pages in public/, which becomes the Space's root.
const project = path.resolve(inputDir);
const pages = path.join(project, "public");
const root = existsSync(path.join(pages, "index.html")) ? pages : project;
const files = [];
const walk = async (directory) => {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(target);
    else files.push(target);
  }
};
await walk(root);

if (!files.some((file) => path.relative(root, file) === "index.html")) {
  throw new Error(`${slug}: publish directory has no root index.html`);
}

const htmlFiles = files.filter((file) => file.endsWith(".html"));
for (const file of htmlFiles) {
  const html = await Bun.file(file).text();
  const name = path.relative(root, file);
  let marked;
  new HTMLRewriter().on("html", { element: (page) => void (marked ??= page.getAttribute("data-example") ?? "") }).transform(html);
  // spacefast.com links to a live example only when its page has this exact text.
  if (marked !== slug || !html.includes(`data-example="${slug}"`)) {
    throw new Error(`${slug}: ${name} needs data-example="${slug}" on its <html> element`);
  }
  // The Space Bar already offers Remix, so a page must not draw a second one.
  if (/(spacefast\.com\/|sf-)badge\.js/.test(html)) {
    throw new Error(`${slug}: ${name} loads a badge; the Space's Remix button replaces it`);
  }
}

console.log(`Validated ${slug}: ${files.length} files, ${htmlFiles.length} HTML pages.`);

#!/usr/bin/env bun

import { lstat, readdir } from "node:fs/promises";
import path from "node:path";
import { projects } from "./catalog-projects.mjs";

const root = path.resolve(import.meta.dirname, "..");
const output = path.join(root, "catalog.json");
const generated = new Set([
  "node_modules",
  "dist",
  "build",
  "out",
  ".next",
  ".open-next",
  ".astro",
  ".spacefast",
  ".spacepress",
  ".stattic",
  "__spacefast",
  "next-env.d.ts",
]);

function plainText(value, limit, field) {
  if (
    typeof value !== "string" ||
    !value.trim() ||
    value.length > limit ||
    /[\x00-\x1f\x7f`<>@]|:\/\/|www\.|\[\[/i.test(value)
  ) {
    throw new Error(field + " must be short plain text without links, code or contact details");
  }
  return value.trim();
}

function entry(kind, slug, title, summary, directory) {
  return {
    kind,
    slug,
    title: plainText(title, 120, directory + " title"),
    summary: plainText(summary, 512, directory + " summary"),
    directory,
  };
}

// Validate each directory before descending. lstat never follows a link at this level.
async function directories(parent, examples = false) {
  if (!(await lstat(parent)).isDirectory()) throw new Error("Expected a directory at " + parent);
  const names = [];
  for (const child of await readdir(parent, { withFileTypes: true })) {
    const name = child.name;
    if (child.isSymbolicLink()) throw new Error("Unexpected symlink at " + name);
    if (generated.has(name) || name.startsWith(".")) continue;
    if (examples && ["starters", "additions", "scripts", "shared", "recipes"].includes(name)) continue;
    if (!child.isDirectory()) continue;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) throw new Error("Invalid slug " + name);
    names.push(name);
  }
  return names.sort();
}

export function validFilePath(name) {
  return (
    name.length <= 200 &&
    name.split("/").every((part) => !part.startsWith(".") && /^[A-Za-z0-9_.\[\]-]+$/.test(part)) &&
    /\.(?:tsx?|md|css|html|astro|mjs|py|json)$/.test(name)
  );
}

async function templateFiles(directory) {
  const files = [];
  const seen = new Set();
  async function visit(prefix) {
    for (const child of await readdir(path.join(root, directory, prefix), {
      withFileTypes: true,
    })) {
      const name = prefix + child.name;
      if (child.isSymbolicLink()) throw new Error("Unexpected symlink at " + name);
      if (child.name === "node_modules" || (!prefix && generated.has(child.name))) continue;
      if (seen.has(name.toLowerCase())) throw new Error("Case conflict at " + name);
      seen.add(name.toLowerCase());
      if (child.isDirectory()) {
        await visit(name + "/");
        continue;
      }
      if (!child.isFile() || !validFilePath(name)) throw new Error("Invalid file path " + name);
      const file = Bun.file(path.join(root, directory, name));
      if (file.size > 128 * 1024) throw new Error("File too large at " + name);
      const sha256 = new Bun.CryptoHasher("sha256").update(await file.bytes()).digest("hex");
      files.push({ path: name, sha256 });
    }
  }
  await visit("");
  if (!files.length || files.length > 32) throw new Error("Expected 1 to 32 files in " + directory);
  return files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

async function recipe(slug) {
  const folder = "recipes/" + slug;
  const meta = path.join(root, folder, "meta.json");
  if (
    !(await lstat(meta)).isFile() ||
    !(await lstat(path.join(root, folder, "site"))).isDirectory()
  ) {
    throw new Error("Expected a metadata file and site directory in " + folder);
  }
  const { slug: id, title, summary, runtime, listed } = await Bun.file(meta).json();
  if (slug !== id) throw new Error(folder + "/meta.json slug must match its directory");
  if (listed === false) return null;
  // The gallery supports inline markup. The CLI shows plain text.
  const text = summary
    .replace(' with `output: "export"`', "")
    .replace("[[wiki links]]", "wiki links");
  return entry(
    "recipe",
    slug,
    runtime === "zero" ? "Legacy · " + title : title,
    text,
    folder + "/site",
  );
}

export async function renderCatalog() {
  const entries = [];
  for (const kind of ["starter", "addition", "example"]) {
    const parent = kind === "example" ? "" : kind + "s/";
    const names = await directories(path.resolve(root, parent), kind === "example");
    for (const slug of names) {
      const description = projects[kind][slug];
      if (!description) throw new Error("Missing catalog description for " + parent + slug);
      const item = entry(kind, slug, ...description, parent + slug);
      if (kind !== "example") {
        item.files = await templateFiles(item.directory);
        if (kind === "starter" && !item.files.some((file) => file.path === "spacefast.config.ts")) {
          throw new Error("Missing spacefast.config.ts in " + item.directory);
        }
      }
      entries.push(item);
    }
    for (const slug of Object.keys(projects[kind])) {
      if (!names.includes(slug)) throw new Error("Missing project " + parent + slug);
    }
  }
  for (const slug of await directories(path.join(root, "recipes"))) {
    const item = await recipe(slug);
    if (item) entries.push(item);
  }
  if (entries.length > 512) throw new Error("Catalog exceeds 512 entries");
  const json = JSON.stringify({ version: 1, entries }, null, 2) + "\n";
  if (Buffer.byteLength(json) > 256 * 1024) throw new Error("Catalog exceeds 256 KiB");
  return json;
}

if (import.meta.main) {
  await Bun.write(output, await renderCatalog());
  console.log("Generated catalog.json");
}

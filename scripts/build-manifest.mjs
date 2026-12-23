#!/usr/bin/env bun

import { mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const recipesRoot = path.join(root, "recipes");
const outputRoot = path.join(root, "dist");
const repoUrl = "https://github.com/spacefast/examples";

const requiredString = (value, field, slug) => {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${slug}/meta.json: ${field} must be a non-empty string`);
  }
  return value;
};

const requiredStrings = (value, field, slug) => {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    throw new Error(`${slug}/meta.json: ${field} must be an array of strings`);
  }
  return value;
};

const slugs = (await readdir(recipesRoot, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .toSorted();

const items = [];
for (const slug of slugs) {
  const recipeRoot = path.join(recipesRoot, slug);
  const meta = await Bun.file(path.join(recipeRoot, "meta.json")).json();
  const prompt = (await Bun.file(path.join(recipeRoot, "prompt.md")).text()).trim();

  if (meta.slug !== slug) {
    throw new Error(`${slug}/meta.json: slug must match its directory`);
  }
  if (!prompt) throw new Error(`${slug}/prompt.md: prompt must not be empty`);
  if (/^#\s/.test(prompt)) {
    throw new Error(`${slug}/prompt.md: prompt must start with the request, not a recipe title`);
  }

  const order = Number(meta.order);
  if (!Number.isFinite(order)) {
    throw new Error(`${slug}/meta.json: order must be a number`);
  }

  const liveUrl = requiredString(meta.live_url, "live_url", slug);
  const publishSlug =
    meta.publish_slug === undefined
      ? slug
      : requiredString(meta.publish_slug, "publish_slug", slug);
  const runtime =
    meta.runtime === undefined ? "static" : requiredString(meta.runtime, "runtime", slug);
  if (runtime !== "static" && runtime !== "zero" && runtime !== "functions") {
    throw new Error(`${slug}/meta.json: runtime must be "static", "zero", or "functions"`);
  }
  items.push({
    slug,
    publishSlug,
    title: requiredString(meta.title, "title", slug),
    name: requiredString(meta.name, "name", slug),
    vertical: requiredString(meta.vertical, "vertical", slug),
    tech: requiredString(meta.tech, "tech", slug),
    summary: requiredString(meta.summary, "summary", slug),
    order,
    ...(runtime === "static" ? {} : { runtime }),
    liveUrl,
    previewUrl: liveUrl,
    setupQuestions: requiredStrings(meta.setup_questions, "setup_questions", slug),
    photoTerms: requiredStrings(meta.photo_terms, "photo_terms", slug),
    prompt,
    repoUrl: `${repoUrl}/tree/master/recipes/${slug}`,
  });
}

items.sort((left, right) => left.order - right.order || left.slug.localeCompare(right.slug));

await rm(outputRoot, { recursive: true, force: true });
await mkdir(outputRoot, { recursive: true });
await Bun.write(path.join(outputRoot, "manifest.json"), `${JSON.stringify(items)}\n`);

// What spacefast.com/remix/<space> can copy. The page leaves out any whose source isn't shared.
const { entries } = await Bun.file(path.join(root, "catalog.json")).json();
const about = new Map(entries.map((entry) => [entry.directory, entry]));
const spaces = await Bun.file(path.join(root, "spaces.json")).json();
const remixes = [
  ...Object.entries(spaces).map(([directory, space]) => {
    const { title, summary } = about.get(directory);
    return { space, title, summary, liveUrl: `https://${space}.space.fast/`, repoUrl: `${repoUrl}/tree/master/${directory}` };
  }),
  ...items.map(({ publishSlug, title, slug, liveUrl, repoUrl }) => ({
    space: publishSlug,
    title,
    summary: about.get(`recipes/${slug}/site`).summary,
    liveUrl,
    repoUrl,
  })),
].toSorted((left, right) => left.space.localeCompare(right.space));
await Bun.write(path.join(outputRoot, "remix.json"), `${JSON.stringify(remixes)}\n`);
await Bun.write(
  path.join(outputRoot, "index.html"),
  '<!doctype html><meta charset="utf-8"><title>Spacefast recipes data</title><a href="./manifest.json">manifest.json</a>\n',
);

console.log(`Built ${items.length} canonical recipes into dist/manifest.json.`);

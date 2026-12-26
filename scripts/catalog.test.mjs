import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { renderCatalog, validFilePath } from "./build-catalog.mjs";
import { sharedCopies } from "./sync-shared.mjs";

const root = path.resolve(import.meta.dirname, "..");
const bun = process.execPath;
let manifestBuild;

async function inspectHtml(html, selectors) {
  const results = new Map(selectors.map((selector) => [selector, []]));
  const rewriter = new HTMLRewriter();
  for (const selector of selectors) {
    let active;
    rewriter.on(selector, {
      element(element) {
        active = {
          attributes: Object.fromEntries(element.attributes),
          text: "",
        };
        results.get(selector).push(active);
      },
      text(chunk) {
        if (active) active.text += chunk.text;
        if (chunk.lastInTextNode) active = undefined;
      },
    });
  }
  await rewriter.transform(new Response(html)).text();
  return results;
}

beforeAll(async () => {
  manifestBuild = Bun.spawn({
    cmd: [bun, "scripts/build-manifest.mjs"],
    cwd: root,
    stdout: "pipe",
    stderr: "pipe",
  });
  await manifestBuild.exited;
});

afterAll(() => {
  manifestBuild?.kill();
});

describe("CLI catalog", () => {
  const catalog = Bun.file(path.join(root, "catalog.json"));

  test("matches the authored projects after the gallery build", async () => {
    expect(await catalog.text(), "Run bun scripts/build-catalog.mjs").toBe(await renderCatalog());
  });

  test("indexes only listed gallery sites and keeps prompts and links in the gallery", async () => {
    const { version, entries } = await catalog.json();
    expect(version).toBe(1);
    const gallery = await Bun.file(path.join(root, "dist/manifest.json")).json();
    expect(entries.filter((item) => item.kind === "recipe").map((item) => item.directory)).toEqual(
      gallery.filter((item) => item.listed !== false).map(({ slug }) => "recipes/" + slug + "/site").sort(),
    );
    for (const item of entries) {
      const fields = ["kind", "slug", "title", "summary", "directory"];
      if (item.kind === "starter" || item.kind === "addition") fields.push("files");
      expect(Object.keys(item).sort(), item.directory).toEqual(fields.sort());
    }
  });

  test("lists installable files in path order with SHA-256 of their raw bytes", async () => {
    const { entries } = await catalog.json();
    for (const { directory, files } of entries.filter((item) => item.files)) {
      const paths = files.map((file) => file.path);
      expect(paths, directory).toEqual(paths.toSorted());
      for (const file of files) {
        const bytes = await Bun.file(path.join(root, directory, file.path)).bytes();
        expect(file).toEqual({
          path: file.path,
          sha256: createHash("sha256").update(bytes).digest("hex"),
        });
      }
    }
  });

  test("allows dynamic routes and rejects unsafe or unsupported file names", () => {
    for (const name of ["sp/app/shop/[...path]/page.tsx", "index.html", "tools/blender.py"]) {
      expect(validFilePath(name), name).toBe(true);
    }
    for (const name of [
      "/app.ts", "../app.ts", "sp/./a.ts", "app//logo.ts", "sp/.config.json",
      "sp\\app.ts", "C:/app.ts", "bad\nname.ts", "file.exe", "x".repeat(198) + ".ts",
    ]) {
      expect(validFilePath(name), name).toBe(false);
    }
  });
});

describe("shared recipe code", () => {
  test("is the same in every recipe that uses it", async () => {
    const copies = await sharedCopies();
    for (const [file, text] of copies) {
      expect(await Bun.file(path.join(root, file)).text(), `${file}: run bun scripts/sync-shared.mjs`).toBe(text);
    }
    const tracked = Bun.spawnSync(["git", "ls-files", "--cached", "--others", "--exclude-standard", "recipes"], { cwd: root });
    const names = /\/(save-reply\.js|example-notice\.js|sp\/csv\.ts|inbox\/inbox\.css|stage-app\.mjs)$/;
    const found = tracked.stdout.toString().split("\n").filter((file) => names.test(file));
    expect(found.sort()).toEqual([...copies.keys()].sort());
  });
});

describe("canonical recipe catalog", () => {
  test("builds a recipe feed containing Technical planning", async () => {
    expect(manifestBuild.exitCode).toBe(0);
    const manifest = await Bun.file(path.join(root, "dist/manifest.json")).json();
    expect(manifest).toContainEqual(
      expect.objectContaining({
        slug: "technical-plan",
        title: "Technical planning",
        liveUrl: "https://technical-plan.view.fast/",
      }),
    );
    expect(manifest).toContainEqual(
      expect.objectContaining({ slug: "status", listed: false, liveUrl: "https://status.view.fast/" }),
    );
    for (const recipe of manifest) {
      expect(recipe.prompt, recipe.slug).toContain(`data-example="${recipe.slug}"`);
    }
  });

  test("marks a recipe that needs a server runtime", async () => {
    expect(manifestBuild.exitCode).toBe(0);
    const manifest = await Bun.file(path.join(root, "dist/manifest.json")).json();
    expect(manifest).toContainEqual(
      expect.objectContaining({
        slug: "unfurl",
        runtime: "functions",
        liveUrl: "https://unfurl.view.fast/",
      }),
    );
  });

  test("labels the public feed as recipes while retaining its historical URL", async () => {
    const document = await inspectHtml(
      await Bun.file(path.join(root, "dist/index.html")).text(),
      ["title", 'a[href="./manifest.json"]'],
    );

    expect(document.get("title")?.[0]?.text).toBe("Spacefast recipes data");
    expect(document.get('a[href="./manifest.json"]')?.[0]?.text).toBe("manifest.json");
  });

  test("blocks placeholder links in listed projects before publication", async () => {
    const site = await mkdtemp(path.join(tmpdir(), "recipe-link-"));
    async function validate(html) {
      await Bun.write(path.join(site, "index.html"), `
        ${html}
        <script src="https://spacefast.com/badge.js" data-example="tip"></script>
      `);
      return Bun.spawnSync([bun, "scripts/validate-publish-dir.mjs", "tip", site], { cwd: root });
    }
    for (const html of [
      '<a href="https://shop.example.com/order">Order</a>',
      '<base href="//shop.example.com/store/"><a href="../order">Order</a>',
      '<a href="order">Order</a><base target="_blank"><base href="https://shop.example.com/"><base href="/">',
      '<base href="https://["><a href="//shop.example.com/order">Order</a>',
      '<base href="data:text/plain,ignored"><a href="//shop.example.com/order">Order</a>',
    ]) {
      const result = await validate(html);
      expect(result.exitCode, html).toBe(1);
      expect(result.stderr.toString(), html).toContain("links to a placeholder: https://shop.example.com/order");
    }
    const local = await validate(
      '<base href="/store/"><base href="https://shop.example.com/"><a href="order">Order</a>',
    );
    expect(local.exitCode, local.stderr.toString()).toBe(0);
  });

  test("validates published outputs during the badge compatibility rollout", async () => {
    const legacy = Bun.spawn({
      cmd: [bun, "scripts/validate-publish-dir.mjs", "status", "recipes/status/site"],
      cwd: root,
      stdout: "pipe",
      stderr: "pipe",
    });
    const canonical = Bun.spawn({
      cmd: [
        bun,
        "scripts/validate-publish-dir.mjs",
        "technical-plan",
        "recipes/technical-plan/site",
      ],
      cwd: root,
      stdout: "pipe",
      stderr: "pipe",
    });

    expect(await legacy.exited).toBe(0);
    expect(await canonical.exited).toBe(0);
  });
});

describe("Technical planning recipe output", () => {
  test("renders a decision-ready, accessible plan with every required planning section", async () => {
    const html = await Bun.file(
      path.join(root, "recipes/technical-plan/site/index.html"),
    ).text();
    const sectionIds = [
      "problem",
      "scope",
      "architecture",
      "milestones",
      "risks",
      "decisions",
      "open-questions",
      "review-checklist",
    ];
    const selectors = [
      "html",
      "title",
      "meta[name=viewport]",
      "main h1",
      ...sectionIds.flatMap((id) => [`main section#${id} h2`, `nav a[href="#${id}"]`]),
      "#milestones tbody tr",
      "#risks thead th",
      "#risks tbody tr",
      "#scope .constraints dt",
      "#decisions li",
      "#decisions dt",
      "#open-questions li",
      "#review-checklist li",
      'script[src="https://spacefast.com/badge.js"][data-example="technical-plan"]',
    ];
    const document = await inspectHtml(html, selectors);

    expect(document.get("html")?.[0]?.attributes.lang).toBe("en");
    expect(document.get("title")?.[0]?.text).toBe("Northstar Sync: offline project sync");
    expect(document.get("meta[name=viewport]")?.length).toBe(1);
    expect(document.get("main h1")?.[0]?.text).toContain("project sync");
    for (const id of sectionIds) {
      expect(document.get(`main section#${id} h2`)?.length, id).toBe(1);
      expect(document.get(`nav a[href="#${id}"]`)?.length, id).toBe(1);
    }
    expect(document.get("#milestones tbody tr")?.length).toBeGreaterThanOrEqual(4);
    expect(document.get("#risks tbody tr")?.length).toBeGreaterThanOrEqual(4);
    expect(document.get("#risks thead th")?.map((entry) => entry.text)).toEqual([
      "Risk",
      "Likelihood",
      "Impact",
      "Mitigation and trigger",
      "Owner",
    ]);
    expect(document.get("#scope .constraints dt")?.map((entry) => entry.text)).toEqual(
      expect.arrayContaining(["Goals", "Target users", "Assumptions", "Security", "Compatibility", "Operations"]),
    );
    expect(document.get("#decisions li")?.length).toBeGreaterThanOrEqual(3);
    expect(document.get("#decisions dt")?.map((entry) => entry.text)).toEqual(
      expect.arrayContaining(["Alternative", "Rationale", "Consequences", "Revisit when"]),
    );
    expect(document.get("#open-questions li")?.length).toBeGreaterThanOrEqual(3);
    expect(document.get("#review-checklist li")?.length).toBeGreaterThanOrEqual(4);
    expect(
      document.get(
        'script[src="https://spacefast.com/badge.js"][data-example="technical-plan"]',
      )?.length,
    ).toBe(1);
  });
});

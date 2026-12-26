import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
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

  test("indexes every gallery site and keeps prompts and links in the gallery", async () => {
    const { version, entries } = await catalog.json();
    expect(version).toBe(1);
    const gallery = await Bun.file(path.join(root, "dist/manifest.json")).json();
    expect(entries.filter((item) => item.kind === "recipe").map((item) => item.directory)).toEqual(
      gallery.map(({ slug }) => "recipes/" + slug + "/site").sort(),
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

describe("Remix app", () => {
  test("serves each independent project from its own public folder", async () => {
    await import("../remix/prepare.mjs");
    const { GET: list } = await import("../remix/sp/app/api/remix/route.ts");
    const { GET: detail } = await import("../remix/sp/app/api/remix/[space]/route.ts");
    const { GET: prompt } = await import("../remix/sp/app/remix/[space]/prompt/route.ts");
    const { entries } = await Bun.file(path.join(root, "catalog.json")).json();
    const { data } = await list().json();
    expect(data.map((item) => item.directory)).toEqual(
      entries.filter((item) => item.kind !== "addition").map((item) => item.directory),
    );
    for (const { space, directory } of data) {
      const request = { params: { space } };
      const { data: item } = await detail(request).json();
      const target = new URL(item.remixUrl);
      expect(target.origin + target.pathname).toBe("https://my.spacefast.com/new");
      expect(target.searchParams.get("git")).toBe("https://github.com/spacefast/examples");
      expect(JSON.parse(target.searchParams.get("path"))).toBe(directory);
      expect(JSON.parse(target.searchParams.get("ref"))).toBe("master");
      expect(prompt(request).body).toBe(item.prompt);
      expect(item.prompt).toContain("--path " + directory + " --ref master");
    }
    const dashboard = await detail({ params: { space: "brightside-growth-dashboard" } }).json();
    expect(dashboard.data.source.path).toBe("recipes/dashboard/site");
    const missing = { params: { space: "not-an-example" } };
    expect(detail(missing).status).toBe(404);
    expect(prompt(missing).status).toBe(404);
  });

  test("describes public source links without creating a Space", async () => {
    const { GET } = await import("../remix/sp/app/api/resolve/route.ts");
    const resolve = (git, ref = "") => GET({ query: new URLSearchParams({ git, ref }) });
    const github = await resolve("spacefast/examples/2025", "release/main").json();
    const url = new URL(github.data.remixUrl);
    expect(JSON.parse(url.searchParams.get("path"))).toBe("2025");
    expect(JSON.parse(url.searchParams.get("ref"))).toBe("release/main");
    const gitlab = "https://gitlab.com/group/subgroup/app/-/tree/main/site";
    expect((await resolve(gitlab).json()).data.source.url).toBe(gitlab);
    expect((await resolve("~/examples/example/blog").json()).data.source).toEqual({
      provider: "spacefast_fork", url: "https://git.spacefast.com/examples/example", path: "blog",
    });
    for (const input of ["", "http://github.com/a/b", "https://other.com/a/b", "a/b/../c",
      "https://github.com/a/b/issues/1", "https://gitlab.com/team/app/-/tree"]) {
      expect(resolve(input).status, input).toBe(400);
    }
    expect(resolve("~/examples/example", "other").status).toBe(400);
  });
});

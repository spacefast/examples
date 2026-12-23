import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { renderCatalog, validFilePath } from "./build-catalog.mjs";
import { readmes, sharedCopies } from "./sync-shared.mjs";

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
    expect(validFilePath("sp/app/shop/[...path]/page.tsx")).toBe(true);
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

describe("example READMEs", () => {
  test("open with links to the live site, its remix and any prompt", async () => {
    for (const [file, text] of await readmes()) {
      expect(await Bun.file(path.join(root, file)).text(), `${file}: run bun scripts/sync-shared.mjs`).toBe(text);
    }
  });
});

describe("saving an example's source", () => {
  // Stands in for the CLI and for the Space's git remote, so nothing leaves this machine.
  function fixture({ remote, availability, checkout = root, identity = true, lookup, renamed, moved, enabled, enableExit = 0, history, ref = "refs/heads/main", drafts, meanwhile = ":", beforeFetch, broken, receipt, publish = 0 } = {}) {
    const base = mkdtempSync(path.join(tmpdir(), "share-source-"));
    const [bare, temp, log, sf] = ["space.git", "temp", "calls", "sf"].map((name) => path.join(base, name));
    mkdirSync(temp);
    writeFileSync(log, "");
    Bun.spawnSync(["git", "init", "--quiet", "--bare", "--initial-branch=main", bare]);
    const bareGit = (args) =>
      Bun.spawnSync(["git", "-C", bare, "-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { stdin: "ignore" }).stdout.toString().trim();
    // Adds a commit with no files to `ref`, on top of main when there is one.
    const inBare = `${Bun.which("git")} -C ${bare} -c user.name=t -c user.email=t@example.com`;
    const draft = (to) =>
      `${inBare} update-ref ${to} $(${inBare} commit-tree $(${inBare} mktree </dev/null) $(${inBare} rev-parse -q --verify refs/heads/main | sed 's/^/-p /') -m Draft)`;
    // Each saved commit is a message and, for a true copy, the files it copied.
    let saved;
    for (const { message, files } of history ?? []) {
      const tree = files ? (bareGit(["fetch", "--quiet", root, "HEAD"]), bareGit(["rev-parse", files])) : bareGit(["mktree"]);
      saved = bareGit(["commit-tree", tree, ...(saved ? ["-p", saved] : []), "-m", message]);
    }
    if (saved) bareGit(["update-ref", ref, saved]);
    writeFileSync(sf, `#!/usr/bin/env bash
echo "$*" >> "${log}"
case "$*" in
  "api GET /v1/spaces/resolve"*)
    if [ -n '${lookup ?? ""}' ] && ! grep -q '^publish ' "${log}"; then echo '${lookup ?? ""}' >&2; exit 20; fi
    slug=\${3#*ref=}; slug=\${slug%%&*}; id=spc_$slug
    if [ -n '${moved ?? ""}' ] && [ "$(grep -c '/resolve' "${log}")" = 2 ]; then id='${moved ?? ""}'; fi
    echo '{"data":{"id":"'"$id"'","slug":"${renamed ?? `'"$slug"'`}","teamSlug":"spacefast-examples"}}' ;;
  "api GET "*"/source/branches"*) echo '{"data":{"branches":${drafts === "branch" ? '[{"name":"idea"}]' : "[]"}}}' ;;
  "api GET "*"/source/workspaces"*) echo '{"data":{"workspaces":${drafts === "workspace" ? '[{"id":"wks_1"}]' : "[]"}}}'${drafts === "two replies" ? "'{}{\"data\":{\"workspaces\":[]}}'" : ""} ;;
  "git update"*) ${meanwhile.startsWith("refs/") ? draft(meanwhile) : meanwhile} ;;
  "publish "*) echo '${receipt ?? '{"data":{"space":{"id":"spc_arcade"}}}'}'; exit ${publish} ;;
  "git origin"*) git remote add origin "${remote ?? bare}" ;;
  *--enable*) echo '${enabled ?? '{"data":{"enabled":true,"remixButton":true}}'}'; exit ${enableExit} ;;
  "source availability"*) echo '${availability ?? '{"data":{"enabled":false,"remixButton":false}}'}' ;;
esac
`);
    chmodSync(sf, 0o755);
    // A Git that works until it's asked for `broken`.
    const bin = path.join(base, "bin");
    mkdirSync(bin);
    writeFileSync(path.join(bin, "git"), `#!/usr/bin/env bash
if [[ "$1" == fetch ]]; then
  echo fetch >> "${log}.fetches"
  if [ "$(wc -l < "${log}.fetches")" = '${beforeFetch ?? ""}' ]; then ${draft("refs/heads/main")}; fi
fi
if [ -n '${broken ?? ""}' ] && [[ "$*" == *'${broken ?? ""}'* ]]; then exit 1; fi
exec "${Bun.which("git")}" "$@"
`);
    chmodSync(path.join(bin, "git"), 0o755);
    const person = { GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.com", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.com" };
    const git = (cwd, ...args) => Bun.spawnSync(["git", "-C", cwd, ...args]).stdout.toString().trim();
    const script = (name, ...args) =>
        Bun.spawnSync(["bash", path.join(checkout, "scripts", name), ...args], {
          cwd: base,
          env: {
            ...process.env,
            GITHUB_REPOSITORY: "spacefast/examples",
            GITHUB_REF_NAME: "master",
            GITHUB_SHA: "abc123",
            ...(identity ? person : { ...Object.fromEntries(Object.keys(person).map((key) => [key, undefined])), GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "user.useConfigOnly", GIT_CONFIG_VALUE_0: "true" }),
            SF_BIN: sf,
            PATH: `${bin}:${process.env.PATH}`,
            TMPDIR: "temp",
          },
        }).exitCode;
    return {
      run: (...args) => script("share-source.sh", ...args),
      publish: (slug, built) => script("publish-recipe.sh", slug, built),
      calls: () => readFileSync(log, "utf8"),
      answer: (from, to) => {
        const text = readFileSync(sf, "utf8");
        expect(text).toContain(from);
        writeFileSync(sf, text.replace(from, to));
      },
      leftovers: () => readdirSync(temp),
      files: () => git(bare, "ls-tree", "-r", "main"),
      commits: () => git(bare, "rev-list", "--count", "main"),
      expected: (directory) => git(root, "ls-tree", "-r", `HEAD:${directory}`),
    };
  }

  test("copies the committed folder once, to the Space that example belongs to", () => {
    const space = fixture();
    expect(space.run("recipes/dashboard/site")).toBe(0);
    expect(space.run("recipes/dashboard/site")).toBe(0);
    expect(space.files()).toBe(space.expected("recipes/dashboard/site"));
    expect(space.commits()).toBe("1");
    expect(space.calls()).toContain("git origin --set-origin --space spc_brightside-growth-dashboard ");
    expect(space.calls()).toContain("--enable --remix-button");
    expect(space.leftovers()).toEqual([]);
  });

  test("refuses a folder that isn't an example before calling the CLI", () => {
    for (const directory of ["", "/", ".", "recipes/dashboard", "recipes/nope/site", "../examples", "scripts"]) {
      const space = fixture();
      expect(space.run(directory), directory).not.toBe(0);
      expect(space.calls(), directory).toBe("");
    }
  });

  test("stops without sharing or leaving its folder when the source can't be read", () => {
    const missing = path.join(tmpdir(), "no-such-space.git");
    expect(existsSync(missing)).toBe(false);
    const unreachable = fixture({ remote: missing });
    expect(unreachable.run("coffee-flight")).not.toBe(0);
    expect(unreachable.calls()).not.toContain("--enable");
    expect(unreachable.leftovers()).toEqual([]);

    const off = '{"data":{"enabled":false,"remixButton":false}}';
    for (const availability of ["{}", " ", `${off}${off}`]) {
      const unclear = fixture({ availability });
      expect(unclear.run("coffee-flight"), availability).not.toBe(0);
      expect(unclear.calls(), availability).toContain("source availability");
      expect(unclear.calls(), availability).not.toContain("--enable");
      expect(unclear.leftovers(), availability).toEqual([]);
    }
  });

  test("changes nothing when Git has no name and email", () => {
    const space = fixture({ identity: false });
    expect(space.run("coffee-flight")).not.toBe(0);
    expect(space.calls()).toBe("");
    expect(space.leftovers()).toEqual([]);
  });

  test("changes nothing when the name now belongs to a renamed Space", () => {
    const space = fixture({ renamed: "someone-else" });
    expect(space.run("coffee-flight")).not.toBe(0);
    expect(space.calls().trim().split("\n")).toEqual([expect.stringMatching(/\/resolve\?ref=coffee-flight&teamRef=spacefast-examples /)]);
    const recipe = fixture({ renamed: "someone-else" });
    expect(recipe.publish("arcade", "site")).not.toBe(0);
    expect(recipe.calls().trim().split("\n")).toEqual([expect.stringMatching(/\/resolve\?ref=arcade&teamRef=spacefast-examples /)]);
    // The name moved to another Space after the recipe looked it up.
    const moving = fixture({ moved: "spc_other" });
    expect(moving.publish("arcade", "site")).not.toBe(0);
    expect(moving.calls().trim().split("\n")).toHaveLength(2);
  });

  test("fails when Spacefast saves the setting but Remix still isn't available", () => {
    for (const enabled of ['{"data":{"enabled":true,"remixButton":false}}', '{"data":{"enabled":true}}', " "]) {
      const space = fixture({ enabled });
      expect(space.publish("arcade", "site"), enabled).not.toBe(0);
      expect(space.calls(), enabled).toContain("--enable --remix-button");
      expect(space.calls(), enabled).not.toContain("publish ");
    }
    const refused = fixture({ enableExit: 1 });
    expect(refused.publish("arcade", "site")).not.toBe(0);
    expect(refused.calls()).not.toContain("publish ");
    const on = '{"data":{"enabled":true,"remixButton":true}}';
    const already = fixture({ availability: on, enabled: "{}" });
    expect(already.run("coffee-flight")).toBe(0);
    expect(already.calls()).not.toContain("--enable");
  });

  test("won't open source that isn't already public here", () => {
    const head = Bun.spawnSync(["git", "-C", root, "rev-parse", "--short=7", "HEAD"]).stdout.toString().trim();
    const copy = { message: `Copy coffee-flight from spacefast/examples@${head}`, files: `${head}:coffee-flight` };
    const refused = {
      "another commit under a copy": { history: [{ message: "Add the client's draft" }, copy] },
      "other files under a copy's message": { history: [{ message: copy.message }] },
      "another example's files": { history: [{ ...copy, files: `${head}:recipes/arcade/site` }] },
      "a revision that doesn't exist": { history: [{ ...copy, message: "Copy coffee-flight from spacefast/examples@0000000" }] },
      "more in the message": { history: [{ ...copy, message: `${copy.message}\n\nPrivate note` }] },
      "only a branch": { history: [copy], ref: "refs/heads/idea" },
      "only a tag": { history: [copy], ref: "refs/tags/v1" },
      "a short-lived branch": { drafts: "branch" },
      "a source workspace": { drafts: "workspace" },
      "two replies in one": { drafts: "two replies" },
      "history Git can't list": { history: [copy], broken: "rev-list" },
      "a message Git can't read": { history: [copy], broken: "log -1" },
      "files Git can't read": { history: [copy], broken: "^{tree}" },
      "a public copy Git can't read": { history: [copy], broken: ":coffee-flight" },
    };
    // The same setup shares a true copy, so each refusal below is for its own reason.
    expect(fixture({ history: [copy, copy] }).run("coffee-flight")).toBe(0);
    for (const [name, options] of Object.entries(refused)) {
      const space = fixture(options);
      expect(space.run("coffee-flight"), name).not.toBe(0);
      expect(space.calls(), name).not.toContain("--enable");
      expect(space.calls(), name).not.toContain("git update");
      expect(space.leftovers(), name).toEqual([]);
    }
  });

  test("won't share what someone adds while it runs", () => {
    for (const ref of ["refs/heads/main", "refs/heads/idea", "refs/tags/v1"]) {
      const space = fixture({ meanwhile: ref });
      expect(space.run("coffee-flight"), ref).not.toBe(0);
      expect(space.calls(), ref).toContain("git update");
      expect(space.calls(), ref).not.toContain("--enable");
    }
  });

  test("checks the commit it fetched, not one listed before someone else's push", () => {
    const head = Bun.spawnSync(["git", "-C", root, "rev-parse", "--short=7", "HEAD"]).stdout.toString().trim();
    const history = [{ message: `Copy coffee-flight from spacefast/examples@${head}`, files: `${head}:coffee-flight` }];
    for (const beforeFetch of [1, 2]) {
      const space = fixture({ history, beforeFetch });
      expect(space.run("coffee-flight"), `fetch ${beforeFetch}`).not.toBe(0);
      expect(space.commits(), `fetch ${beforeFetch}`).toBe("2");
      expect(space.calls(), `fetch ${beforeFetch}`).not.toContain("--enable");
    }

    // Once shared, a push that slips in is replaced by a new copy, or the run fails.
    const on = '{"data":{"enabled":true,"remixButton":true}}';
    const replaced = fixture({ history, availability: on, beforeFetch: 1 });
    expect(replaced.run("coffee-flight")).toBe(0);
    expect(replaced.files()).toBe(replaced.expected("coffee-flight"));
    const late = fixture({ history, availability: on, meanwhile: "refs/heads/main" });
    expect(late.run("coffee-flight")).not.toBe(0);
  });

  test("stops when a new Space's receipt doesn't name it", () => {
    for (const receipt of ["", "not JSON", "{}", '{"data":{"space":{"id":""}}}', '{"data":{"space":{"id":"spc_other"}}}']) {
      const space = fixture({ receipt, lookup: '{"error":{"code":"not_found","status":404}}' });
      expect(space.publish("arcade", "site"), receipt).not.toBe(0);
      expect(space.calls(), receipt).not.toContain("git origin");
    }
    const space = fixture();
    expect(space.run("coffee-flight", "")).not.toBe(0);
    expect(space.calls()).not.toContain("git origin");
  });

  test("finishes sharing after the first try saved the source but couldn't share it", () => {
    const space = fixture({ enabled: '{"data":{"enabled":true,"remixButton":false}}' });
    expect(space.run("coffee-flight")).not.toBe(0);
    expect(space.commits()).toBe("1");
    space.answer('"remixButton":false}}\'; exit 0', '"remixButton":true}}\'; exit 0');
    expect(space.run("coffee-flight")).toBe(0);
    expect(space.commits()).toBe("1");
  });

  test("keeps history people added once the source is shared", () => {
    const space = fixture({ history: [{ message: "Edited in the dashboard" }], availability: '{"data":{"enabled":true,"remixButton":true}}' });
    expect(space.run("coffee-flight")).toBe(0);
    expect(space.commits()).toBe("2");
  });

  test("takes the Space from the commit it copies, not from local edits", () => {
    const checkout = mkdtempSync(path.join(tmpdir(), "share-checkout-"));
    const write = (file, text) => {
      mkdirSync(path.dirname(path.join(checkout, file)), { recursive: true });
      writeFileSync(path.join(checkout, file), text);
    };
    write("scripts/share-source.sh", readFileSync(path.join(root, "scripts/share-source.sh"), "utf8"));
    write("scripts/find-space.sh", readFileSync(path.join(root, "scripts/find-space.sh"), "utf8"));
    write("recipes/one/meta.json", '{"slug":"one"}');
    write("recipes/one/site/index.html", "one");
    write("spaces.json", '{"":"everything"}');
    const git = (...args) => Bun.spawnSync(["git", "-C", checkout, "-c", "user.name=t", "-c", "user.email=t@example.com", ...args]).exitCode;
    expect([git("init", "--quiet"), git("add", "--all"), git("commit", "--quiet", "-m", "one")]).toEqual([0, 0, 0]);
    write("recipes/one/meta.json", '{"slug":"one","publish_slug":"two"}');

    const space = fixture({ checkout });
    expect(space.run("recipes/one/site")).toBe(0);
    expect(space.calls()).toContain("--space spc_one ");
    expect(space.calls()).not.toContain("two");

    const everything = fixture({ checkout });
    expect(everything.run("")).not.toBe(0);
    expect(everything.calls()).toBe("");
  });

  const order = (space) =>
    space.calls().trim().split("\n").map((call) => (call.includes("/resolve") ? "look up" : call.split(" ").slice(0, 2).join(" ")));
  const checks = ["api GET", "api GET", "api GET"];
  const sharing = ["look up", "source availability", "git origin", ...checks, "git update", ...checks, "source availability"];

  test("shares a recipe's source before publishing it to the same Space", () => {
    const space = fixture();
    expect(space.publish("dashboard", "site")).toBe(0);
    expect(order(space)).toEqual(["look up", ...sharing, "publish site"]);
    expect(space.files()).toBe(space.expected("recipes/dashboard/site"));
    for (const call of space.calls().trim().split("\n")) {
      expect(call).toContain("brightside-growth-dashboard");
    }
    expect(space.calls()).toContain("--git-repository spacefast/examples --git-branch master --git-commit abc123");
  });

  test("leaves the live site alone when its source can't be shared", () => {
    for (const broken of [{ remote: path.join(tmpdir(), "no-such-space.git") }, { availability: "{}" }, { identity: false }]) {
      const space = fixture(broken);
      expect(space.publish("arcade", "site")).not.toBe(0);
      expect(space.calls()).not.toContain("publish ");
    }
  });

  test("publishes a new recipe first, because it has no Space to hold its source", () => {
    const space = fixture({ lookup: '{"error":{"code":"not_found","status":404}}' });
    expect(space.publish("arcade", "site")).toBe(0);
    expect(order(space)).toEqual(["look up", "publish site", ...sharing]);
    expect(space.calls()).toContain("--slug arcade");
  });

  test("fails without changing anything when the Space can't be looked up", () => {
    const lookups = ['{"error":{"code":"forbidden","status":403}}', "connection refused"];
    for (const lookup of lookups) {
      const space = fixture({ lookup });
      expect(space.publish("arcade", "site"), lookup).not.toBe(0);
      expect(order(space), lookup).toEqual(["look up"]);
    }
    for (const [slug, built] of [["", "site"], ["../arcade", "site"], ["nope", "site"], ["arcade", ""], ["arcade", "nope"]]) {
      const space = fixture();
      expect(space.publish(slug, built), `${slug} ${built}`).not.toBe(0);
      expect(space.calls()).toBe("");
    }
  });

  test("fails when publishing fails", () => {
    expect(fixture({ publish: 1 }).publish("arcade", "site")).not.toBe(0);
  });
});

test("every example has a Space of its own", async () => {
  const spaces = Object.values(await Bun.file(path.join(root, "spaces.json")).json());
  for (const slug of readdirSync(path.join(root, "recipes"))) {
    const meta = Bun.file(path.join(root, "recipes", slug, "meta.json"));
    if (await meta.exists()) spaces.push((await meta.json()).publish_slug ?? slug);
  }
  expect(spaces.toSorted()).toEqual([...new Set(spaces)].toSorted());
});

describe("publishing workflow", () => {
  const workflow = Bun.YAML.parse(readFileSync(path.join(root, ".github/workflows/publish.yml"), "utf8"));

  /** Runs the step that decides what a push releases, on a repository that makes `change`. */
  function released(change) {
    const checkout = mkdtempSync(path.join(tmpdir(), "publish-workflow-"));
    const output = path.join(mkdtempSync(path.join(tmpdir(), "publish-output-")), "output");
    writeFileSync(output, "");
    const git = (...args) =>
      Bun.spawnSync(["git", "-C", checkout, "-c", "user.name=t", "-c", "user.email=t@example.com", ...args]).stdout.toString().trim();
    const write = (file, text) => {
      mkdirSync(path.dirname(path.join(checkout, file)), { recursive: true });
      writeFileSync(path.join(checkout, file), text);
    };
    const commit = () => {
      git("add", "--all");
      git("commit", "--quiet", "--message", "change");
      return git("rev-parse", "HEAD");
    };
    git("init", "--quiet");
    for (const slug of ["one", "two"]) write(`recipes/${slug}/site/index.html`, slug);
    for (const file of ["catalog.json", "spaces.json", ".github/workflows/publish.yml"]) write(file, "{}");
    const before = commit();
    change({ write, git });
    const { run } = workflow.jobs["discover-recipes"].steps.find((step) => step.id === "list");
    const { exitCode } = Bun.spawnSync(["bash", "-eo", "pipefail", "-c", run], {
      cwd: checkout,
      env: { ...process.env, ONLY: "", BEFORE: before, GITHUB_SHA: commit(), GITHUB_EVENT_NAME: "push", GITHUB_OUTPUT: output },
    });
    expect(exitCode).toBe(0);
    const lines = readFileSync(output, "utf8").trim().split("\n");
    return {
      slugs: JSON.parse(lines.find((line) => line.startsWith("slugs=")).slice("slugs=".length)),
      feed: lines.includes("feed_changed=true"),
    };
  }

  test("releases a recipe when its files change, move or go, but not one that's gone", () => {
    expect(released(({ write }) => write("recipes/one/site/index.html", "new"))).toEqual({ slugs: ["one"], feed: false });
    expect(released(({ git }) => git("mv", "recipes/one/site/index.html", "recipes/one/site/home.html")).slugs).toEqual(["one"]);
    expect(released(({ git }) => git("rm", "-r", "--quiet", "recipes/one")).slugs).toEqual([]);
    expect(released(({ write }) => write("recipes/two/site/café menu.png", "new")).slugs).toEqual(["two"]);
    expect(released(({ write }) => write("README.md", "new")).slugs).toEqual([]);
  });

  test("republishes the feed when the names or summaries it lists change", () => {
    for (const file of ["catalog.json", "spaces.json"]) {
      expect(released(({ write }) => write(file, "[]")), file).toEqual({ slugs: [], feed: true });
    }
  });

  test("releases nothing by itself when the workflow changes", () => {
    const both = ({ write }) => {
      write(".github/workflows/publish.yml", "[]");
      write("recipes/one/site/index.html", "new");
    };
    expect(released(both)).toEqual({ slugs: [], feed: false });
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
      expect(recipe.prompt, recipe.slug).not.toContain("badge.js");
    }
  });

  test("lists every example and recipe once by its Space, for the remix pages", async () => {
    expect(manifestBuild.exitCode).toBe(0);
    const remixes = await Bun.file(path.join(root, "dist/remix.json")).json();
    const spaces = await Bun.file(path.join(root, "spaces.json")).json();
    const recipes = await Bun.file(path.join(root, "dist/manifest.json")).json();
    expect(remixes.map(({ space }) => space).toSorted()).toEqual(
      [...Object.values(spaces), ...recipes.map(({ publishSlug }) => publishSlug)].toSorted(),
    );
    expect(new Set(remixes.map(({ space }) => space)).size).toBe(remixes.length);
    expect(remixes).toContainEqual({
      space: "signal-desk",
      title: expect.any(String),
      summary: expect.any(String),
      liveUrl: "https://signal-desk.space.fast/",
      repoUrl: "https://github.com/spacefast/examples/tree/master/nextjs",
    });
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

  test("accepts pages that carry their example marker and leave Remix to the Space Bar", async () => {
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

  test("refuses a marker that isn't on the page's own <html> element, and a bundled badge", () => {
    const check = (html) => {
      const site = mkdtempSync(path.join(tmpdir(), "marker-"));
      writeFileSync(path.join(site, "index.html"), html);
      return Bun.spawnSync([bun, path.join(root, "scripts/validate-publish-dir.mjs"), "arcade", site]).exitCode;
    };
    expect(check('<!doctype html><html lang="en" data-example="arcade"><body></body></html>')).toBe(0);
    for (const html of [
      '<html><!-- <html data-example="arcade"> --></html>',
      '<html><html-widget data-example="arcade"></html-widget></html>',
      '<html data-example="band"></html>',
      '<html data-example="arcade"><script src="./sf-badge.js"></script></html>',
    ]) {
      expect(check(html), html).not.toBe(0);
    }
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
    ];
    const document = await inspectHtml(html, selectors);

    expect(document.get("html")?.[0]?.attributes).toEqual({ lang: "en", "data-example": "technical-plan" });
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
  });
});

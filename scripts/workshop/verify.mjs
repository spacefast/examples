import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";

const home = process.env.SPACEFAST_HOME;
if (!home) throw new Error("Use a fresh SPACEFAST_HOME for the workshop test.");
const projects = join(home, "spacepress-dev");
const sites = await readdir(projects);
assert.equal(sites.length, 1, "Expected a single disposable sf dev instance.");
const project = join(projects, sites[0]);
const owner = JSON.parse(await readFile(join(project, "owner.json")));
assert.equal(owner.app, "field-school");

// Run the Worker bundle from sf build. sf dev serves only the WordPress side.
const archive = join(home, "workshop.tgz");
const entries = execFileSync("tar", ["-tzf", archive], { encoding: "utf8" });
const path = entries.split("\n").find((name) => name.endsWith("/bundle.json"));
assert.ok(path, "Build the example before running this test.");
const bundle = JSON.parse(execFileSync("tar", ["-xOzf", archive, path]));
const entry = bundle.modules[bundle.mainModule].js;
const { default: worker } = await import(
  "data:text/javascript;base64," + Buffer.from(entry).toString("base64")
);

function wp(request) {
  return JSON.parse(
    execFileSync("php", [join(import.meta.dirname, "wordpress.php")], {
      cwd: join(project, "wordpress"),
      input: JSON.stringify(request),
      encoding: "utf8",
    }),
  );
}

function call(viewer, method, route, body) {
  return wp({ viewer, method, route, body });
}

async function route(viewer, path, input, cookie = viewer ? "wordpress_logged_in_test=local" : "") {
  const request = new Request(
    "http://localhost" + path,
    input && {
      method: "POST",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify(input),
    },
  );
  // Supply an already authenticated visitor in place of the hosted relay.
  const SPACE = {
    async action(name, body) {
      const result = call(viewer, "POST", "/spacepress/v1/actions/" + name, body);
      if (result.status >= 400) {
        throw Object.assign(new Error(result.body.detail), { status: result.status });
      }
      return result.body;
    },
  };
  return worker.fetch(request, { SPACE }, {});
}

test("search, confirm a booking, and enforce the same rule through its Ability", async () => {
  const { editor, student, other } = wp({ method: "setup" });
  const term = randomUUID().replaceAll("-", "");
  const title = "Night photography " + term;
  const slug = "night-" + term;
  function create(kind, row) {
    const response = call(editor, "POST", "/spacepress/v1/" + kind, row);
    assert.equal(response.status, 201, JSON.stringify(response.body));
    return response.body.data.id;
  }
  const workshopId = create("workshops", { title, slug, open: true, status: "published" });
  create("workshops", {
    title: "Night portraits " + term,
    slug: "draft-" + term,
    status: "draft",
  });
  assert.equal((await route(0, "/api/workshop-search")).status, 400);
  for (const viewer of [0, editor]) {
    const result = await route(viewer, "/api/workshop-search?term=" + term);
    assert.equal(result.status, 200);
    assert.deepEqual(await result.json(), [{ title, slug }]);
  }

  const ability = "/wp-abilities/v1/abilities/field-school/confirm-booking";
  const discovery = call(student, "GET", ability);
  assert.equal(discovery.status, 200);
  assert.deepEqual(discovery.body.input_schema.required, ["bookingId"]);
  const bookingId = create("bookings", { workshopId, studentId: student });
  const read = () => call(student, "GET", "/spacepress/v1/bookings/" + bookingId).body.data;
  const confirm = (viewer) => route(viewer, "/api/confirm-booking", { bookingId });
  const run = (viewer, id = bookingId) =>
    call(viewer, "POST", ability + "/run", { input: { bookingId: id } });

  assert.equal(read().confirmed, false);
  assert.equal((await route(student, "/api/confirm-booking", { bookingId: -1 })).status, 400);
  assert.equal((await confirm(0)).status, 401);
  for (const [viewer, cookie] of [
    [student, ""],
    [student, "theme=dark"],
    [0, "wordpress_logged_in_test=expired"],
  ]) {
    const response = await route(viewer, "/api/confirm-booking", { bookingId }, cookie);
    assert.equal(response.status, 401);
  }
  assert.equal((await confirm(other)).status, 404);
  assert.equal(run(0).status, 401);
  assert.equal(run(other).status, 404);
  assert.equal(call(other, "GET", "/spacepress/v1/bookings/" + bookingId).status, 404);
  assert.equal(
    call(student, "PATCH", "/spacepress/v1/bookings/" + bookingId, { confirmed: true }).status,
    403,
  );
  assert.equal(read().confirmed, false);
  const accepted = await confirm(student);
  assert.equal(accepted.status, 200);
  assert.deepEqual(await accepted.json(), { confirmed: true });
  assert.equal(read().confirmed, true);
  const secondId = create("bookings", { workshopId, studentId: other });
  assert.deepEqual(run(other, secondId), { status: 200, body: { confirmed: true } });
  assert.equal(
    call(other, "GET", "/spacepress/v1/bookings/" + secondId).body.data.confirmed,
    true,
  );

  const closed = create("workshops", {
    title: "Daytime walk",
    slug: "closed-" + term,
    open: false,
    status: "published",
  });
  const held = create("bookings", { workshopId: closed, studentId: student });
  assert.equal(
    (await route(student, "/api/confirm-booking", { bookingId: held })).status,
    409,
  );
  assert.equal(
    call(student, "GET", "/spacepress/v1/bookings/" + held).body.data.confirmed,
    false,
  );
});

// Needs the app running. Leaves comments in the local database and uses up its rate limit,
// so wait a minute before running it again.
import assert from "node:assert/strict";
import test from "node:test";
import { posts } from "../sp/shared.ts";

const origin = `http://localhost:${Number(process.env.PORT ?? 4173)}`;
const api = `${origin}/wp-json/spacepress/v1`;
const post = posts[0];

async function call(name, input) {
  const response = await fetch(`${api}/actions/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const body = await response.json();
  return { status: response.status, body, data: body.data, pointer: body.pointer };
}

const comment = (fields) => ({
  post,
  name: "Mara",
  body: "Read it twice.",
  reader: crypto.randomUUID(),
  submissionId: crypto.randomUUID(),
  ...fields,
});

test("a retry keeps one comment, and only its reader sees it as theirs", async () => {
  const input = comment({ name: "  Mara   Lind ", body: `<b>${crypto.randomUUID()}</b>` });
  const first = await call("addComment", input);
  assert.equal(first.status, 200);
  assert.deepEqual((await call("addComment", input)).data, first.data);

  const own = await call("thread", { post, reader: input.reader });
  const rows = own.data.comments.filter((row) => row.body === input.body);
  assert.equal(rows.length, 1);
  assert.deepEqual(Object.keys(rows[0]).sort(), ["body", "createdAt", "id", "mine", "name"]);
  assert.equal(rows[0].name, "Mara Lind");
  assert.equal(rows[0].mine, true);
  assert.ok(!JSON.stringify(own.body).includes(input.reader), "The response includes a reader key");

  const other = await call("thread", { post, reader: crypto.randomUUID() });
  assert.equal(other.data.comments.find((row) => row.body === input.body).mine, false);
  const elsewhere = await call("thread", { post: posts[1], reader: input.reader });
  assert.ok(!elsewhere.data.comments.some((row) => row.body === input.body));
});

test("the server refuses bad comments", async () => {
  const before = (await call("thread", { post })).data.total;
  for (const [fields, status, pointer] of [
    [{ body: " \n " }, 422, "/body"],
    [{ body: "a".repeat(601) }, 422, "/body"],
    [{ name: "a".repeat(41) }, 422, "/name"],
    [{ reader: "someone" }, 422, "/reader"],
    [{ post: "no-such-post" }, 404, "/post"],
  ]) {
    const refused = await call("addComment", comment(fields));
    assert.deepEqual([refused.status, refused.pointer], [status, pointer]);
  }
  assert.equal((await call("thread", { post })).data.total, before);
});

test("each reader holds a reaction once", async () => {
  const [one, two] = [crypto.randomUUID(), crypto.randomUUID()];
  const fire = async (reader) =>
    (await call("thread", { post, reader })).data.reactions.find((row) => row.name === "fire");
  const { count } = await fire(one);
  const set = (reader, on) => call("react", { post, name: "fire", on, reader });

  for (const { status } of await Promise.all([set(one, true), set(one, true)])) assert.equal(status, 200);
  assert.equal((await set(one, true)).status, 200);
  assert.deepEqual(await fire(one), { name: "fire", count: count + 1, mine: true });
  assert.deepEqual(await fire(two), { name: "fire", count: count + 1, mine: false });
  await set(two, true);
  await set(one, false);
  await set(one, false);
  assert.deepEqual(await fire(one), { name: "fire", count: count + 1, mine: false });
  await set(two, false);
  assert.equal((await fire(two)).count, count);
  assert.equal((await call("react", { post, name: "🔥", on: true, reader: one })).status, 422);
});

test("signed-out visitors can't moderate or read the tables", async () => {
  const added = await call("addComment", comment());
  assert.equal(added.status, 200, "Wait a minute for the rate limit, then run this again");
  const { id } = added.data;
  assert.equal((await call("hideComment", { id, hide: "yes" })).status, 401);
  assert.equal((await call("deleteComment", { id })).status, 401);
  assert.ok((await call("thread", { post })).data.comments.some((row) => row.id === id));
  for (const table of ["comments", "reactions"]) {
    assert.equal((await fetch(`${api}/${table}`)).status, 401, table);
  }
  const threads = await (await fetch(`${api}/threads`)).json();
  assert.ok(!JSON.stringify(threads).includes('"author"'), "The public row names its author");
  const page = await fetch(`${origin}/moderate/`, { redirect: "manual" });
  assert.equal(page.status, 302);
});

test("one address can't flood a post", async () => {
  const statuses = [];
  for (let attempt = 0; attempt < 11; attempt += 1) {
    statuses.push((await call("addComment", comment({ body: "" }))).status);
  }
  assert.equal(statuses.at(-1), 429);
});

// Needs a built site running, see README.md. Adds reactions to the local database and uses
// up its rate limit, so wait a minute before running it again.

import { expect, test } from "bun:test";

import { articles } from "../sp/articles";

const api = `http://localhost:${Number(process.env.PORT ?? 4173)}/wp-json/spacepress/v1`;
const [article, other] = articles.map((entry) => entry.slug);

type Tally = { name: string; count: number; mine: boolean };

async function call(name: string, input: object) {
  const response = await fetch(`${api}/actions/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const text = await response.text();
  const { data, pointer } = JSON.parse(text);
  return { status: response.status, data, pointer, text };
}

async function fire(reader?: string, slug = article) {
  const { data } = await call("articleReactions", { article: slug, reader });
  return data.find((tally: Tally) => tally.name === "fire");
}

test("a reader holds each reaction once and can take it back", async () => {
  const [one, two] = [crypto.randomUUID(), crypto.randomUUID()];
  const set = (reader: string, on: boolean, name = "fire") => call("react", { article, name, on, reader });
  const { count } = await fire(one);
  const elsewhere = await fire(one, other);

  // The same press again, as after a lost response, and twice at once.
  await Promise.all([set(one, true), set(one, true)]);
  expect((await set(one, true)).status).toBe(200);
  expect(await fire(one)).toEqual({ name: "fire", count: count + 1, mine: true });
  expect(await fire(two)).toEqual({ name: "fire", count: count + 1, mine: false });
  expect(await fire()).toEqual({ name: "fire", count: count + 1, mine: false });
  expect(await fire(one, other)).toEqual(elsewhere);

  // Another reader can't take it back, and a second emoji doesn't replace the first.
  await set(two, false);
  await set(one, true, "clap");
  expect(await fire(one)).toEqual({ name: "fire", count: count + 1, mine: true });

  await set(one, false);
  await set(one, false);
  await set(one, false, "clap");
  expect(await fire(one)).toEqual({ name: "fire", count, mine: false });
});

test("the server refuses unknown articles, emoji and readers", async () => {
  const good = { article, name: "fire", on: true, reader: crypto.randomUUID() };
  for (const [fields, status, pointer] of [
    [{ article: "no-such-article" }, 404, "/article"],
    [{ article: `${article}'--` }, 404, "/article"],
    [{ name: "potato" }, 422, "/name"],
    [{ reader: "someone" }, 422, "/reader"],
    [{ reader: "" }, 422, "/reader"],
  ] as const) {
    const refused = await call("react", { ...good, ...fields });
    expect([refused.status, refused.pointer]).toEqual([status, pointer]);
  }
  expect((await fire(good.reader)).mine).toBe(false);
});

test("nothing public identifies a reader", async () => {
  const reader = crypto.randomUUID();
  const saved = await call("react", { article, name: "wow", on: true, reader });
  const read = await call("articleReactions", { article, reader });
  expect(saved.data).toEqual({ on: true });
  expect(Object.keys(read.data[0]).sort()).toEqual(["count", "mine", "name"]);

  const table = await fetch(`${api}/reactions`);
  expect([401, 403]).toContain(table.status);
  const pulses = await (await fetch(`${api}/pulses`)).json();
  expect(pulses.data.length).toBeGreaterThan(0);
  expect(pulses.data[0]).not.toHaveProperty("author");
  for (const text of [saved.text, read.text, JSON.stringify(pulses)]) expect(text).not.toContain(reader);
  const write = await fetch(`${api}/pulses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ article, stamp: "x" }),
  });
  expect([401, 403]).toContain(write.status);
  await call("react", { article, name: "wow", on: false, reader });
});

test("search finds real articles and survives anything typed into it", async () => {
  const search = async (q: string) =>
    (await fetch(`${api}/actions/searchArticles?${new URLSearchParams({ q })}`)).json();

  const wanted = articles[3];
  const { data } = await search(wanted.title);
  expect(data.indexed).toBe(articles.length);
  expect(data.results[0]).toEqual({ title: wanted.title, excerpt: wanted.excerpt, url: wanted.url });

  for (const q of ["", " ", "a", "zzzqqq", "%' --", "%", "<script>alert(1)</script>", "\0", "(".repeat(3000)]) {
    expect((await search(q)).data.results).toEqual([]);
  }
  expect((await call("searchArticles", { q: ["wordpress"] })).status).toBe(400);
  expect((await call("searchArticles", {})).data.results).toEqual([]);
});

test("one address can't flood the reactions", async () => {
  const reader = crypto.randomUUID();
  const statuses = [];
  for (let press = 0; press < 31; press += 1) {
    statuses.push((await call("react", { article, name: "love", on: false, reader })).status);
  }
  expect(statuses.at(-1)).toBe(429);
}, 60_000);

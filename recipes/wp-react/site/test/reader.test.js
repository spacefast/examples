import assert from "node:assert/strict";
import test from "node:test";
import { fetchPost, fetchPosts } from "../src/api.js";
import { PER_PAGE } from "../src/config.js";

test("the WordPress client paginates a trimmed search and keeps embedded categories", async (t) => {
  const controller = new AbortController();
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.signal, controller.signal);
    assert.deepEqual(Object.fromEntries(url.searchParams), {
      page: "2",
      per_page: String(PER_PAGE),
      orderby: "date",
      order: "desc",
      search: "open web",
      _embed: "1",
    });
    return Response.json(
      [{ id: 8, _embedded: { "wp:term": [[{ taxonomy: "category", name: "News" }]] } }],
      { headers: { "X-WP-TotalPages": "4" } },
    );
  });
  const result = await fetchPosts({ page: 2, search: " open web ", signal: controller.signal });
  assert.equal(result.totalPages, 4);
  assert.deepEqual(result.posts[0].categories, ["News"]);
});

test("an invalid search parameter is an error, a search with no results is empty", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    if (url.searchParams.get("search") === "missing") return Response.json([]);
    return Response.json({ code: "rest_invalid_param" }, { status: 400 });
  });
  assert.deepEqual((await fetchPosts({ search: "missing" })).posts, []);
  await assert.rejects(fetchPosts({ search: "invalid" }), /400/);
});

test("missing and malformed articles have distinct messages", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) =>
    url.pathname.endsWith("/posts/3") ? Response.json({}, { status: 404 }) : Response.json({}),
  );
  await assert.rejects(fetchPost(3), /couldn’t be found/);
  await assert.rejects(fetchPost(7), /invalid post/);
  await assert.rejects(fetchPost(0), /address is invalid/);
});

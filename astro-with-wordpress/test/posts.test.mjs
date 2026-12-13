import assert from "node:assert/strict";
import test from "node:test";

test("WordPress excerpts keep word boundaries without splitting inline text", async (t) => {
  t.mock.property(process, "env", {
    ...process.env,
    WORDPRESS_URL: "https://example.space.fast",
  });
  t.mock.method(globalThis, "fetch", async () =>
    Response.json([
      {
        slug: "example",
        date: "2026-01-01T12:00:00",
        title: { rendered: "Space<em>fast</em> &amp; WordPress" },
        excerpt: {
          rendered:
            "<p>One<br />two</p><p>Three <strong>words</strong>!</p>" +
            "<ul><li>Four</li><li>Five</li></ul><script>hidden</script>",
        },
        content: {
          rendered: '<p onclick="hidden()">Safe <em>text</em></p><script>hidden</script>',
        },
      },
    ]),
  );
  const { loadPosts } = await import("../src/lib/posts.ts");
  const [post] = await loadPosts();
  assert.equal(post.title, "Spacefast & WordPress");
  assert.equal(post.excerpt, "One two Three words! Four Five");
  assert.equal(post.html, "<p>Safe <em>text</em></p>");
});

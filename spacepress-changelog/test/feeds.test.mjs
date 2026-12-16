import assert from "node:assert/strict";
import test from "node:test";

const site = new URL(`http://127.0.0.1:${Number(process.env.PORT ?? 4173)}`);
const changes = [
  [
    "waitlist",
    "Waitlist reminders",
    "Fixes",
    "2026-03-07",
    "Students who leave a waitlist no longer get reminders.",
  ],
  [
    "booking-links",
    "Booking links",
    "Fixes",
    "2026-03-07",
    "Confirmation links now open the right workshop.",
  ],
  [
    "night-photography",
    "Night photography",
    "Classes",
    "2026-03-06",
    "Bring a tripod for the evening walk.",
  ],
];

async function read(path, contentType) {
  const response = await fetch(new URL(path, site), { redirect: "error" });
  assert.equal(response.status, 200, path);
  assert.equal(response.headers.get("content-type").split(";")[0], contentType);
  const text = await response.text();
  assert.doesNotMatch(text, /private-draft|Unannounced classes|Draft for the next term/);
  return text;
}

for (const [path, expected] of [
  ["/changelog/", changes],
  ["/changelog/tags/fixes/", changes.filter(([, , tag]) => tag === "Fixes")],
  ["/changelog/tags/classes/", changes.filter(([, , tag]) => tag === "Classes")],
]) {
  test(`${path} lists the same published changes as its feed`, async () => {
    const html = await read(path, "text/html");
    assert.ok(html.includes(`href="${path}feed/"`));
    const links = [...html.matchAll(/<h2><a href="([^"]+)">([^<]+)<\/a><\/h2>/g)];
    assert.deepEqual(
      links.map((match) => match.slice(1)),
      expected.map(([slug, title]) => [`/changelog/${slug}/`, title]),
    );

    const rss = await read(path + "feed/", "application/rss+xml");
    const items = [...rss.matchAll(/<item>(.*?)<\/item>/gs)];
    assert.equal(items.length, expected.length);
    for (const [index, [slug, title, tag, date, summary]] of expected.entries()) {
      assert.ok(html.includes(`href="/changelog/tags/${tag.toLowerCase()}/"`));
      const item = items[index][1];
      assert.ok(item.includes(`<title>${title}</title>`));
      assert.ok(item.includes(`<link>${site.origin}/changelog/${slug}/</link>`));
      assert.ok(item.includes(`<category><![CDATA[${tag}]]></category>`));
      assert.ok(item.includes(`<description><![CDATA[${summary}]]></description>`));
      assert.equal(
        new Date(item.match(/<pubDate>([^<]+)<\/pubDate>/)[1]).toISOString().slice(0, 10),
        date,
      );
    }
  });
}

test("the public links resolve and the draft is private", async () => {
  for (const [slug, title] of changes) {
    const article = await read(`/changelog/${slug}/`, "text/html");
    assert.ok(article.includes(`<h1>${title}</h1>`));
  }
  for (const path of ["/changelog/private-draft/", "/changelog/private-draft.md"]) {
    const draft = await fetch(new URL(path, site), { redirect: "manual" });
    assert.equal(draft.status, 404, path);
  }
});

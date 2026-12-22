// What a real WordPress feed or a real reader breaks. Runs before every build.

import { expect, test } from "bun:test";

import { findArticles, searchText, type SearchDocument } from "../sp/shared";
import { renderArticle, renderIndex } from "../tools/render";
import { articleHtml, normalize, plain, type Post } from "../tools/wordpress";

const source = new URL("https://news.example.com/");

const post = (fields: Partial<Post>): Post => ({
  id: 7,
  slug: "a-post",
  link: "https://news.example.com/a-post/",
  date: "2026-08-01T00:30:00",
  date_gmt: "2026-08-01T00:30:00",
  title: { rendered: "A post" },
  excerpt: { rendered: "<p>Short. <a>Continue reading A post</a></p>" },
  content: { rendered: "<p>Body.</p>" },
  ...fields,
});

test("a real editor's HTML survives a narrow column", () => {
  const html = articleHtml(
    `<p>Intro with an <a href="/about">link</a>.</p>
    <img src="/a.png" width="1200" height="800" alt="A wide screenshot">
    <iframe width="560" height="315" src="https://www.youtube.com/embed/x"></iframe>
    <table><tr><td style="width:900px">Wide cell</td></tr></table>
    <figure class="wp-block-gallery island"><img src="http://cdn.example.com/b.png"></figure>
    <pre><code>const x = 1 &lt; 2;</code></pre>`,
    "https://news.example.com/a-post/",
  );

  expect(html).toContain('href="https://news.example.com/about"');
  expect(html).toContain('src="https://news.example.com/a.png"');
  expect(html).toContain('loading="lazy"');
  expect(html).not.toMatch(/width=|height=|style=/);
  expect(html).toContain('<div class="embed"><iframe');
  expect(html).toContain('<div class="table-scroll"><table>');
  expect(html).toContain("</table></div>");
  expect(html).toContain('src="https://cdn.example.com/b.png"');
  // WordPress block classes stay. Others can't borrow this site's styles.
  expect(html).toContain('class="wp-block-gallery"');
  expect(html).toContain("<pre><code>const x = 1 &lt; 2;</code></pre>");
  expect(plain(html)).toContain("Intro with an link.");
});

test("nothing in imported HTML can run or take over the page", () => {
  const html = articleHtml(
    `<script>steal()</script><style>body{display:none}</style>
    <img src="https://cdn.example.com/a.png" onerror="steal()"><img src="data:image/svg+xml,x">
    <a href="javascript:steal()">one</a><a href="java&#115;cript:steal()">two</a>
    <svg onload="steal()"><script>steal()</script></svg>
    <form action="https://evil.example"><input name="password"><button>Sign in</button></form>
    <iframe src="https://evil.example/frame"></iframe><p>Still here</p><iframe srcdoc="<script>steal()</script>"></iframe>
    <div id="q" data-article="a-post">text</div><a href="#q">jump</a><h1>Big</h1></div></main>`,
    "https://news.example.com/a-post/",
  );

  expect(html).not.toMatch(/steal|<script|<style|<svg|<form|<input|<button|<iframe|javascript|data:|data-article|onerror/i);
  expect(html).toContain('<a href="https://evil.example/frame">Open the embed on evil.example</a>');
  expect(html).toContain("<p>Still here</p>");
  expect(html).toContain('id="wp-q">text</div>');
  expect(html).toContain('href="#wp-q"');
  expect(html).toContain("<h2>Big</h2>");
  expect(html).not.toContain("</main>");
});

test("messy fields become safe text, URLs and file names", () => {
  const article = normalize(
    post({
      slug: "../../index",
      link: "javascript:steal()",
      title: { rendered: "Q&#038;A: &lt;script&gt; &#8220;live&#8221;" },
      _embedded: {
        author: [{ name: '"><img src=x onerror=steal()>', avatar_urls: { "96": "javascript:steal()" } }],
        "wp:featuredmedia": [{ source_url: 'https://cdn.example.com/a.png"onload="steal()', alt_text: '"><b>' }],
        "wp:term": [[{ taxonomy: "category", name: "R&amp;D" }], [{ taxonomy: "post_tag", name: "news" }]],
      },
    }),
  );
  expect(article).toMatchObject({
    slug: "post-7",
    title: "Q&A: <script> “live”",
    excerpt: "Short.",
    sourceUrl: null,
    author: { avatar: null },
    categories: ["R&D"],
    tags: ["news"],
  });

  for (const html of [renderArticle(article, source), renderIndex([article, article], source)]) {
    expect(html).toContain("Q&amp;A: &lt;script&gt;");
    expect(html).not.toMatch(/onload="|<b>|<img src=x|javascript:/);
    expect(html).toContain('<script src="https://spacefast.com/badge.js" data-example="wp-zero"></script>');
  }
});

const entry = (title: string, body: string, categories: string[] = []): SearchDocument => ({
  slug: title,
  url: `/posts/${title}`,
  title,
  excerpt: "",
  categories,
  text: searchText([title, ...categories, body].join(" ")),
});

test("search ranks a title above a body mention and needs every word", () => {
  const documents = [
    entry("Community notes", "Mentions Gutenberg once. Don’t miss it."),
    entry("Gutenberg ships", "The editor lands.", ["Releases"]),
    entry("WordPress 7.2", "Out now."),
  ];
  const titles = (query: string) => findArticles(documents, query).map((hit) => hit.title);

  expect(titles("gutenberg")).toEqual(["Gutenberg ships", "Community notes"]);
  expect(titles("  RELEASES ")).toEqual(["Gutenberg ships"]);
  expect(titles("7.2")).toEqual(["WordPress 7.2"]);
  expect(titles("don't miss")).toEqual(["Community notes"]);
  expect(titles("gutenberg helicopters")).toEqual([]);
  for (const query of ["", "   ", "g", "%", "_ _", "<script>", "(".repeat(5000)]) {
    expect(titles(query)).toEqual([]);
  }
  expect(findArticles(Array.from({ length: 30 }, () => entry("Same", "same")), "same")).toHaveLength(8);
});

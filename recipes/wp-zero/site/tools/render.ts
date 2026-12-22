// HTML rendering. No fetching here. This takes `Article[]` and returns pages.
//
// Everything from WordPress is escaped here except `contentHtml`, which
// wordpress.ts has already sanitized.

import { reactionKinds } from "../sp/shared";
import { ACCENT, BADGE_SLUG, SITE_NAME, SITE_TAGLINE } from "./config";
import type { Article } from "./wordpress";

const BADGE = `<script src="https://spacefast.com/badge.js" data-example="${BADGE_SLUG}"></script>`;

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function articleUrl(article: Article): string {
  return `/posts/${article.slug}`;
}

type PageInput = {
  title: string;
  description: string;
  source: URL;
  body: string;
  image?: string | null;
};

function page(input: PageInput): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(input.title)}</title>
    <meta name="description" content="${escapeHtml(input.description)}">
    <meta property="og:title" content="${escapeHtml(input.title)}">
    <meta property="og:description" content="${escapeHtml(input.description)}">
    <meta property="og:type" content="website">${
      input.image ? `\n    <meta property="og:image" content="${escapeHtml(input.image)}">` : ""
    }
    <meta name="color-scheme" content="light">${input.image ? "" : `\n    <style>:root { --cover: ${ACCENT}; }</style>`}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Abril+Fatface&family=PT+Serif:ital,wght@0,400;0,700;1,400&display=swap">
    <link rel="stylesheet" href="/assets/styles.css">
    <script type="module" src="/assets/cover.js"></script>
    <script type="module" src="/assets/reactions.js"></script>
    <noscript><style>.search, .island { display: none; }</style></noscript>
  </head>
  <body>
    <a class="skip" href="#main">Skip to content</a>
${input.body}
    <footer class="colophon">
      Articles from <a href="${escapeHtml(input.source.href)}" rel="noopener">${escapeHtml(input.source.host)}</a>.
      Content belongs to its authors.
    </footer>
    <script type="module" src="/assets/search.js"></script>
    ${BADGE}
  </body>
</html>
`;
}

/** The strip above every cover, with the search box and the panel it opens. */
function topbar(source: URL, home: boolean): string {
  return `<div class="topbar">
        ${
          home
            ? `<p>${escapeHtml(SITE_TAGLINE)}</p>`
            : `<a class="wordmark" href="/">${escapeHtml(SITE_NAME)}</a>`
        }
        <p class="source-note">From <a href="${escapeHtml(source.href)}" rel="noopener">${escapeHtml(source.host)}</a></p>
        <form class="search" role="search" data-search>
          <label for="q">Search articles</label>
          <input id="q" name="q" type="search" autocomplete="off">
        </form>
      </div>
      <section class="search-panel" id="search-panel" hidden aria-label="Search results">
        <p id="search-meta" role="status"></p>
        <button type="button" id="search-clear">Clear search</button>
        <ol id="search-results"></ol>
      </section>`;
}

function byline(article: Article, original = ""): string {
  return `<p class="byline">By ${escapeHtml(article.author.name)}, <time datetime="${isoDate(article.date)}">${formatDate(article.date)}</time>. ${article.readingMinutes} min read.${original}</p>`;
}

/** WordPress cuts excerpts mid-sentence. End on the last whole one when there is one. */
function brief(excerpt: string): string {
  return excerpt.match(/^.{40,}[.!?](?=\s)/)?.[0] ?? excerpt;
}

function photo(article: Article, loading: "eager" | "lazy"): string {
  if (!article.image) return "";
  return `<img src="${escapeHtml(article.image.url)}" alt="${escapeHtml(article.image.alt)}" loading="${loading}" decoding="async">`;
}

/** The photo with every reader's stamp on it. Without a photo the stamps land on the color. */
function coverArt(article: Article, link: boolean): string {
  const image = photo(article, "eager");
  return `<div class="cover-art${image ? "" : " cover-art--plain"}">
          ${link && image ? `<a href="${articleUrl(article)}" aria-hidden="true" tabindex="-1">${image}</a>` : image}
          <div class="stamps" data-stamps aria-hidden="true"></div>
        </div>`;
}

function coverSource(article: Article): string {
  return `data-cover="${escapeHtml(article.image?.url ?? "")}"`;
}

function reactionBar(article: Article): string {
  const buttons = reactionKinds.map(
    ({ name, emoji, label }) => `
            <button class="reaction" type="button" data-reaction="${name}" data-emoji="${emoji}" title="${label}" aria-label="${label}" aria-pressed="false" disabled>
              <span class="reaction-emoji" aria-hidden="true">${emoji}</span>
              <span class="reaction-count" data-count>&nbsp;</span>
            </button>`,
  );
  return `<section class="island reactions" aria-label="Reactions" data-article="${escapeHtml(article.slug)}">
          <div class="reaction-buttons" role="group" aria-label="React to this article">${buttons.join("")}
          </div>
          <p class="reactions-status" role="status" data-status>Loading reactions</p>
        </section>`;
}

function story(article: Article): string {
  return `<article class="story">
            ${article.image ? `<a href="${articleUrl(article)}" aria-hidden="true" tabindex="-1">${photo(article, "lazy")}</a>` : ""}
            <h3><a href="${articleUrl(article)}">${escapeHtml(article.title)}</a></h3>
            <p>${escapeHtml(brief(article.excerpt))}</p>
            ${byline(article)}
          </article>`;
}

export function renderIndex(articles: Article[], source: URL): string {
  const [lead, ...rest] = articles;
  if (!lead) throw new Error("Cannot render an index with no articles.");
  const pictured = rest.filter((article) => article.image);
  const written = rest.filter((article) => !article.image);

  const body = `    <header class="cover cover--front" ${coverSource(lead)}>
      ${topbar(source, true)}
      <h1 class="nameplate"><a href="/">${escapeHtml(SITE_NAME)}</a></h1>
      <article class="cover-story" id="main" tabindex="-1">
        ${coverArt(lead, true)}
        <div class="cover-lines">
          <h2><a href="${articleUrl(lead)}">${escapeHtml(lead.title)}</a></h2>
          <p>${escapeHtml(brief(lead.excerpt))}</p>
          ${byline(lead)}
          ${reactionBar(lead)}
        </div>
      </article>
    </header>
    <main class="inside">
      <h2>More stories</h2>
      <div class="stories${pictured.length && written.length ? "" : " stories--one"}">
        ${[pictured, written]
          .filter((column) => column.length > 0)
          .map((column) => `<div>\n          ${column.map(story).join("\n          ")}\n        </div>`)
          .join("\n        ")}
      </div>
    </main>`;

  return page({
    title: SITE_NAME,
    description: SITE_TAGLINE,
    source,
    body,
    image: lead.image?.url ?? null,
  });
}

/** Posts often open with their own featured image. The cover already shows it. */
function withoutCoverPhoto(article: Article): string {
  const file = article.image?.url.split("?")[0]?.split("/").pop()?.replace(/(-scaled)?(-\d+x\d+)?\.\w+$/, "");
  const first = article.contentHtml.slice(0, 4000).match(/<figure\b[\s\S]*?<\/figure>/)?.[0];
  if (!file || !first?.includes(file) || first.indexOf("<figure", 1) > 0) return article.contentHtml;
  return article.contentHtml.replace(first, "");
}

export function renderArticle(article: Article, source: URL): string {
  const original = article.sourceUrl ? ` <a href="${escapeHtml(article.sourceUrl)}" rel="noopener">Original</a>` : "";
  const filed = article.categories.length > 0 ? ` Filed under ${escapeHtml(article.categories.slice(0, 3).join(", "))}.` : "";

  const body = `    <main>
      <article>
        <header class="cover${article.image ? "" : " cover--plain"}" ${coverSource(article)}>
          ${topbar(source, false)}
          <div class="cover-story" id="main" tabindex="-1">
            ${coverArt(article, false)}
            <div class="cover-lines">
              <h1>${escapeHtml(article.title)}</h1>
              ${byline(article, filed + original)}
            </div>
          </div>
        </header>
        <div class="prose">
${withoutCoverPhoto(article)}
        </div>
        <footer class="back-cover">
          <div class="stamps" data-stamps aria-hidden="true"></div>
          ${reactionBar(article)}
          <a href="/">Back to ${escapeHtml(SITE_NAME)}</a>
        </footer>
      </article>
    </main>`;

  return page({
    title: `${article.title} | ${SITE_NAME}`,
    description: article.excerpt.slice(0, 180),
    source,
    body,
    image: article.image?.url ?? null,
  });
}

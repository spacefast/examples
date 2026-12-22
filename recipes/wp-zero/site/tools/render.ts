// HTML rendering. No fetching here — this takes `Article[]` and returns pages.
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
  /** Article pages load the reaction bar. */
  reactions?: boolean;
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
    <meta name="color-scheme" content="light">
    <style>:root { --accent: ${ACCENT}; }</style>
    <link rel="stylesheet" href="/assets/styles.css">${
      input.reactions ? `\n    <script type="module" src="/assets/reactions.js"></script>` : ""
    }
    <noscript><style>.search, .island { display: none; }</style></noscript>
  </head>
  <body>
    <a class="skip" href="#main">Skip to content</a>
    ${masthead(input.source)}
    <main id="main">
${input.body}
    </main>
    ${colophon(input.source)}
    <script type="module" src="/assets/search.js"></script>
    ${BADGE}
  </body>
</html>
`;
}

function masthead(source: URL): string {
  return `<header class="masthead">
      <div class="shell masthead-inner">
        <a class="wordmark" href="/">${escapeHtml(SITE_NAME)}</a>
        <span class="masthead-rule" aria-hidden="true"></span>
        <form class="search" role="search" data-search>
          <label for="q">Search articles</label>
          <input id="q" name="q" type="search" placeholder="Search articles…" autocomplete="off">
        </form>
        <p class="source-note">
          Words from <a href="${escapeHtml(source.href)}" rel="noopener">${escapeHtml(source.host)}</a>
        </p>
      </div>
    </header>
    <section class="search-panel" id="search-panel" hidden aria-label="Search results">
      <div class="shell">
        <p class="search-meta" id="search-meta" role="status" aria-live="polite"></p>
        <ol class="search-results" id="search-results"></ol>
      </div>
    </section>`;
}

function colophon(source: URL): string {
  return `<footer class="colophon">
      <div class="shell colophon-grid">
        <div>
          <h2>Static half</h2>
          <p>
            Every word and image on this page was pulled from
            <a href="${escapeHtml(source.href)}" rel="noopener">${escapeHtml(source.host)}</a>
            through the WordPress REST API when the site was built, and written to a flat
            file. No server ran to show it to you.
          </p>
        </div>
        <div>
          <h2>Live half</h2>
          <p>
            The reaction bar and the search box talk to server code published alongside
            these files. It keeps a private table of reactions, tells open pages when one
            changes, and searches the articles from this build.
          </p>
        </div>
        <div>
          <h2>Colophon</h2>
          <p>
            Built with <a href="https://spacefast.com" rel="noopener">Spacefast</a>. Content
            belongs to its authors.
          </p>
        </div>
      </div>
    </footer>`;
}

function byline(article: Article, extra?: string): string {
  const avatar = article.author.avatar
    ? `<img src="${escapeHtml(article.author.avatar)}" alt="" width="22" height="22" loading="lazy">`
    : "";
  return `<p class="byline">
            ${avatar}
            <span>${escapeHtml(article.author.name)}</span>
            <span class="sep" aria-hidden="true">/</span>
            <time datetime="${isoDate(article.date)}">${formatDate(article.date)}</time>
            <span class="sep" aria-hidden="true">/</span>
            <span>${article.readingMinutes} min read</span>${extra ? `\n            ${extra}` : ""}
          </p>`;
}

function figure(article: Article, className: string): string {
  if (!article.image) {
    return `<div class="${className} is-empty" aria-hidden="true"></div>`;
  }
  return `<figure class="${className}">
            <img src="${escapeHtml(article.image.url)}" alt="${escapeHtml(article.image.alt)}" loading="lazy" decoding="async">
          </figure>`;
}

function tags(names: string[]): string {
  if (names.length === 0) return "";
  return `<p class="tags">${names
    .slice(0, 3)
    .map((name) => escapeHtml(name))
    .join(" · ")}</p>`;
}

export function renderIndex(articles: Article[], source: URL): string {
  const [lead, ...rest] = articles;
  if (!lead) throw new Error("Cannot render an index with no articles.");

  const body = `      <div class="shell">
        <p class="tagline">${escapeHtml(SITE_TAGLINE)}</p>

        <article class="lead">
          <div>
            <p class="kicker">Lead story</p>
            <h2><a href="${articleUrl(lead)}">${escapeHtml(lead.title)}</a></h2>
            <p>${escapeHtml(lead.excerpt)}</p>
            ${byline(lead)}
          </div>
          <a href="${articleUrl(lead)}" aria-hidden="true" tabindex="-1">
            ${figure(lead, "lead-figure")}
          </a>
        </article>

        <h2 class="section-head">More from the wire</h2>
        <div class="cards">
${rest
  .map(
    (article) => `          <article class="card">
            <a href="${articleUrl(article)}" aria-hidden="true" tabindex="-1">
              ${figure(article, "card-figure")}
            </a>
            ${tags(article.categories)}
            <h3><a href="${articleUrl(article)}">${escapeHtml(article.title)}</a></h3>
            <p>${escapeHtml(article.excerpt)}</p>
            ${byline(article)}
          </article>`,
  )
  .join("\n")}
        </div>
      </div>`;

  return page({
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_TAGLINE,
    source,
    body,
    image: lead.image?.url ?? null,
  });
}

function reactionBar(article: Article): string {
  const buttons = reactionKinds.map(
    ({ name, emoji, label }) => `
            <button class="reaction" type="button" data-reaction="${name}" data-emoji="${emoji}" title="${label}" aria-label="${label}" aria-pressed="false" disabled>
              <span class="reaction-emoji" aria-hidden="true">${emoji}</span>
              <span class="reaction-count" data-count>·</span>
            </button>`,
  );
  return `<section class="island reactions" aria-labelledby="reactions" data-article="${escapeHtml(article.slug)}">
          <p class="reactions-lede">
            <span class="reactions-title" id="reactions">Was this any good?</span>
            <span class="reactions-hint">No sign-in. Counts update live for everyone reading right now.</span>
          </p>
          <div class="reaction-buttons" role="group" aria-label="React to this article">${buttons.join("")}
          </div>
          <p class="reactions-status" role="status" data-status>Reading reactions…</p>
        </section>`;
}

export function renderArticle(article: Article, source: URL): string {
  const hero = article.image
    ? `<figure class="hero">
          <img src="${escapeHtml(article.image.url)}" alt="${escapeHtml(article.image.alt)}" fetchpriority="high" decoding="async">
        </figure>`
    : "";

  const body = `      <article class="shell article">
        <div class="article-header">
          <a class="back" href="/">← ${escapeHtml(SITE_NAME)}</a>
          ${tags(article.categories)}
          <h1>${escapeHtml(article.title)}</h1>
          <p class="standfirst">${escapeHtml(article.excerpt)}</p>
          ${byline(
            article,
            article.sourceUrl
              ? `<span class="sep" aria-hidden="true">/</span>
            <a href="${escapeHtml(article.sourceUrl)}" rel="noopener">Original</a>`
              : "",
          )}
        </div>
        ${hero}
        <div class="prose">
${article.contentHtml}
        </div>
        ${reactionBar(article)}
      </article>`;

  return page({
    title: `${article.title} — ${SITE_NAME}`,
    description: article.excerpt.slice(0, 180),
    source,
    body,
    reactions: true,
    image: article.image?.url ?? null,
  });
}

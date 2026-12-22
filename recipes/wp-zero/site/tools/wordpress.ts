// The only file that talks to WordPress.
//
// `_embed` inlines the author, the featured image and the terms into the same
// response, so eighteen posts cost one request.
//
// WordPress hands back HTML in fields that look like plain text, optional embeds,
// and markup written by whoever can publish there. This file cleans all of it once,
// so the renderer only ever sees an `Article`.

import { createWordPressClient, type WordPressPost } from "@spacefast/wordpress";
import { decode } from "html-entities";
import sanitizeHtml from "sanitize-html";

import { POST_LIMIT, WORDPRESS_URL } from "./config";

export type Article = {
  slug: string;
  title: string;
  date: Date;
  excerpt: string;
  /** The post body, sanitized and made responsive. Safe to place in a page. */
  contentHtml: string;
  /** Plain text of the body, for the search index. */
  plainText: string;
  author: { name: string; avatar: string | null };
  image: { url: string; alt: string } | null;
  categories: string[];
  tags: string[];
  readingMinutes: number;
  /** The original post, so credit stays with the source. */
  sourceUrl: string | null;
};

type Embedded = {
  author?: { name?: string; avatar_urls?: Record<string, string> }[];
  "wp:featuredmedia"?: {
    source_url?: string;
    alt_text?: string;
    media_details?: { sizes?: Record<string, { source_url?: string }> };
  }[];
  "wp:term"?: { taxonomy?: string; name?: string }[][];
};

export type Post = WordPressPost & {
  _embedded?: Embedded;
  jetpack_featured_media_url?: string;
};

const allowedTags = [
  ...sanitizeHtml.defaults.allowedTags,
  "img", "iframe", "video", "audio", "source", "ins", "del", "details", "summary",
];
const nonTextTags = ["script", "style", "textarea", "option", "noscript", "button", "svg"];

// Other embeds become a link to the page they came from.
const embedHosts = [
  "www.youtube.com",
  "www.youtube-nocookie.com",
  "player.vimeo.com",
  "videopress.com",
  "video.wordpress.com",
  "wordpress.tv",
];

/** An absolute web address, or null for anything else (`javascript:`, `data:`, broken URLs). */
export function webUrl(value: string | undefined, base?: string): string | null {
  if (!value || !URL.canParse(value, base)) return null;
  const url = new URL(value, base);
  return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
}

/** Strip tags and decode the entities WordPress puts in "plain" fields. */
export function plain(html: string): string {
  const safe = sanitizeHtml(html, { allowedTags, allowedAttributes: {}, nonTextTags });
  return decode(safe.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    // A tag became a space, so `a <a>link</a>.` would otherwise end in "link ."
    .replace(/\s+([,.;:!?%)\]])/g, "$1")
    .replace(/([([])\s+/g, "$1")
    .trim();
}

/**
 * The editor's HTML, safe and ready for a narrow column.
 *
 * Scripts, inline styles, event handlers and unknown embeds are dropped. Relative
 * links point back at the source. IDs get a prefix, so imported markup can't take
 * over an ID this site uses.
 */
export function articleHtml(html: string, base?: string): string {
  const safe = sanitizeHtml(html, {
    allowedTags,
    nonTextTags,
    allowedAttributes: {
      "*": ["id"],
      a: ["href", "data-embed"],
      img: ["src", "srcset", "sizes", "alt", "title", "loading", "decoding"],
      iframe: ["src", "title", "allow", "allowfullscreen", "loading"],
      video: ["src", "poster", "controls", "preload"],
      audio: ["src", "controls", "preload"],
      source: ["src", "type"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan", "scope"],
      ol: ["start", "reversed"],
      time: ["datetime"],
    },
    allowedClasses: { "*": ["wp-*", "has-*", "align*"] },
    allowedSchemes: ["https", "http", "mailto"],
    allowedSchemesByTag: { img: ["https"], video: ["https"], audio: ["https"], source: ["https"] },
    allowProtocolRelative: false,
    allowedIframeHostnames: embedHosts,
    transformTags: {
      // The article title is the only h1 on the page.
      h1: "h2",
      a: (tagName, { href, "data-embed": _, ...attribs }) => {
        if (href?.startsWith("#")) return { tagName, attribs: { ...attribs, href: `#wp-${href.slice(1)}` } };
        const target = href?.startsWith("mailto:") ? href : webUrl(href, base);
        return { tagName, attribs: target ? { ...attribs, href: target } : attribs };
      },
      img: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          // Old posts link images over http, which a secure page would block.
          src: webUrl(attribs.src, base)?.replace(/^http:/, "https:") ?? "",
          alt: attribs.alt ?? "",
          loading: "lazy",
          decoding: "async",
        },
      }),
      iframe: (tagName, attribs): sanitizeHtml.Tag => {
        const src = webUrl(attribs.src, base);
        if (!src) return { tagName, attribs: {} };
        const { protocol, hostname } = new URL(src);
        if (protocol === "https:" && embedHosts.includes(hostname)) {
          return { tagName, attribs: { ...attribs, src, title: attribs.title || "Embedded media", loading: "lazy" } };
        }
        // Labelled below. The sanitizer's own `text` option drops the words that follow.
        return { tagName: "a", attribs: { href: src, "data-embed": hostname } };
      },
      video: (tagName, attribs) => ({ tagName, attribs: { ...attribs, controls: "", preload: "metadata" } }),
      audio: (tagName, attribs) => ({ tagName, attribs: { ...attribs, controls: "", preload: "none" } }),
      "*": (tagName, attribs) => ({
        tagName,
        attribs: attribs.id ? { ...attribs, id: `wp-${attribs.id}` } : attribs,
      }),
    },
    // `tag` is the original name, so an embed turned into a link still arrives as an iframe.
    // Slideshow arrows arrive as links with no address and no words.
    exclusiveFilter: ({ tag, attribs, text }) =>
      ((tag === "img" || tag === "iframe") && !attribs.src && !attribs.href) ||
      (tag === "a" && !attribs.href && !attribs.id && !text.trim()),
  });

  // The sanitizer closes every tag, so these pairs always match up.
  return safe
    .replace(/ data-embed="([^"]*)">/g, ">Open the embed on $1")
    .replace(/<iframe\b[^>]*><\/iframe>/g, (iframe) => `<div class="embed">${iframe}</div>`)
    .replace(/<table\b/g, '<div class="table-scroll"><table')
    .replace(/<\/table>/g, "</table></div>");
}

export function normalize(post: Post): Article {
  const embedded = post._embedded ?? {};
  const author = embedded.author?.[0];
  const media = embedded["wp:featuredmedia"]?.[0];
  const terms = embedded["wp:term"]?.flat() ?? [];
  const names = (taxonomy: string) =>
    terms.flatMap((term) => (term?.taxonomy === taxonomy && term.name ? [plain(term.name)] : []));

  const title = plain(post.title?.rendered ?? "") || "Untitled";
  const content = post.content?.rendered ?? "";
  const plainText = plain(content);
  const sourceUrl = webUrl(post.link);
  const imageUrl = webUrl(media?.media_details?.sizes?.large?.source_url ?? media?.source_url ?? post.jetpack_featured_media_url);

  return {
    // The slug names a file and a URL. Anything unusual falls back to the post ID.
    slug: /^[a-z0-9_-]{1,120}$/.test(post.slug ?? "") ? post.slug : `post-${Number(post.id)}`,
    title,
    date: new Date(post.date_gmt ? `${post.date_gmt}Z` : (post.date ?? Date.now())),
    // WordPress excerpts trail off with "Continue reading …" or a bare "[…]".
    // Neither belongs in a standfirst or a card.
    excerpt: plain(post.excerpt?.rendered ?? "")
      .replace(/\s*Continue reading.*$/i, "")
      .replace(/[\s,;:]*\[?(?:…|\.\.\.)\]?\s*$/, "…"),
    contentHtml: articleHtml(content, sourceUrl ?? undefined),
    plainText,
    author: {
      name: plain(author?.name ?? "") || "The newsroom",
      avatar: webUrl(author?.avatar_urls?.["96"] ?? author?.avatar_urls?.["48"]),
    },
    image: imageUrl ? { url: imageUrl, alt: media?.alt_text || title } : null,
    categories: names("category"),
    tags: names("post_tag"),
    readingMinutes: Math.max(1, Math.round(plainText.split(" ").length / 220)),
    sourceUrl,
  };
}

export async function fetchArticles(): Promise<Article[]> {
  const wp = createWordPressClient({ url: WORDPRESS_URL, signal: AbortSignal.timeout(30_000) });
  const { data } = await wp.posts.list<Post>({
    perPage: POST_LIMIT,
    orderBy: "date",
    _embed: true,
  });
  // Password-protected posts arrive without a body.
  const articles = data.filter((post) => !post.content?.protected).map(normalize);
  if (articles.length === 0) throw new Error(`${wp.restBaseUrl} has no public posts.`);
  return articles;
}

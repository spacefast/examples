import { createWordPressClient, WordPressRestError } from "@spacefast/wordpress";
import DOMPurify from "dompurify";
import { API_BASE, PER_PAGE } from "./config.js";

function posts() {
  try {
    return createWordPressClient({ url: API_BASE }).posts;
  } catch {
    throw new Error(
      "Check API_BASE in src/config.js. Use the public HTTPS address of a WordPress site.",
    );
  }
}

function readerError(error) {
  if (error instanceof WordPressRestError) {
    return new Error(`The WordPress site responded with an error (${error.status}).`);
  }
  if (error instanceof SyntaxError)
    return new Error("The WordPress site returned unreadable JSON.");
  if (error instanceof TypeError) {
    return new Error(
      "Couldn’t load stories. Check your connection and try again.",
    );
  }
  return error;
}

export async function fetchPosts({ page = 1, search = "", signal } = {}) {
  const term = search.trim();
  try {
    const { data, pagination } = await posts().list(
      {
        page,
        perPage: PER_PAGE,
        orderBy: "date",
        order: "desc",
        search: term || undefined,
        _embed: true,
      },
      { signal },
    );
    return { posts: data.map(normalizePost), totalPages: pagination.totalPages ?? 1 };
  } catch (error) {
    if (
      term &&
      page === 1 &&
      error instanceof WordPressRestError &&
      error.code === "rest_post_invalid_page_number"
    ) {
      return { posts: [], totalPages: 0 };
    }
    throw readerError(error);
  }
}

export async function fetchPost(id, signal) {
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("That post address is invalid.");
  try {
    const post = await posts().get(id, { _embed: true }, { signal });
    if (post === null) throw new Error("That post couldn’t be found.");
    return normalizePost(post);
  } catch (error) {
    throw readerError(error);
  }
}

function normalizePost(p) {
  if (!Number.isSafeInteger(p?.id) || p.id < 1) {
    throw new Error("The WordPress site returned an invalid post.");
  }
  const embedded = p._embedded || {};
  const author = (embedded.author && embedded.author[0]) || null;
  const media = (embedded["wp:featuredmedia"] && embedded["wp:featuredmedia"][0]) || null;
  const terms = Array.isArray(embedded["wp:term"]) ? embedded["wp:term"].flat() : [];
  const categories = terms
    .filter((t) => t?.taxonomy === "category" && typeof t.name === "string")
    .map((t) => t.name);

  const contentHtml = clean(p.content && p.content.rendered);

  return {
    id: p.id,
    title: stripTags(clean(p.title && p.title.rendered)) || "Untitled",
    excerpt: stripTags(clean(p.excerpt && p.excerpt.rendered)),
    contentHtml,
    date: p.date,
    link: typeof p.link === "string" && p.link.startsWith("https://") ? p.link : undefined,
    readingMinutes: estimateReadingMinutes(contentHtml),
    categories,
    author: author
      ? {
          name: typeof author.name === "string" ? author.name : "Unknown",
          avatar: author.avatar_urls ? author.avatar_urls["96"] || author.avatar_urls["48"] : null,
          description: stripTags(clean(author.description)),
        }
      : null,
    featuredImage: media
      ? {
          src: media.media_details?.sizes?.large?.source_url || media.source_url,
          width: media.media_details?.width || 3,
          height: media.media_details?.height || 2,
          alt: stripTags(clean(media.alt_text)) || "",
          caption: stripTags(clean(media.caption && media.caption.rendered)),
        }
      : null,
  };
}

function clean(html) {
  if (!html) return "";
  return DOMPurify.sanitize(html, { ADD_ATTR: ["target"], FORBID_ATTR: ["style"] });
}

function stripTags(html) {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
}

function estimateReadingMinutes(html) {
  const words = stripTags(html).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

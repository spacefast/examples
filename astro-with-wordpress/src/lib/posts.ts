import { createWordPressClient, type WordPressPost } from "@spacefast/wordpress";
import { decode } from "html-entities";
import sanitizeHtml from "sanitize-html";

type EditorialPost = WordPressPost & {
  content: { rendered: string };
  date: string;
  excerpt: { rendered: string };
  title: { rendered: string };
  _embedded?: { "wp:featuredmedia"?: FeaturedMedia[] };
};

type ImageFile = { source_url?: string; width?: number; height?: number };
type FeaturedMedia = {
  alt_text?: string;
  source_url?: string;
  media_details?: { width?: number; height?: number; sizes?: Record<string, ImageFile> };
};

const url = process.env.WORDPRESS_URL?.trim() || import.meta.env.WORDPRESS_URL?.trim();
const legacy = process.env.SPACEFAST_DATA_SOURCES || process.env.SPACEFAST_DATASOURCES;
const client = createWordPressClient({
  url: url || (legacy ? undefined : "https://wordpress.org/news"),
});

function plainText(html: string) {
  // Keep only word boundaries. Inline formatting can split a single word.
  const text = sanitizeHtml(html, {
    allowedTags: [
      "br", "hr", "p", "div", "blockquote", "pre", "address", "article", "section",
      "h1", "h2", "h3", "h4", "h5", "h6", "figure", "figcaption",
      "ol", "ul", "li", "dl", "dt", "dd", "table", "caption", "tr", "td", "th",
    ],
    allowedAttributes: {},
  });
  return decode(text.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

// Posts without a featured image, or with one that is not on HTTPS, have no photo.
function photo(media?: FeaturedMedia) {
  if (!media?.source_url?.startsWith("https://")) return undefined;
  const { width, height, sizes = {} } = media.media_details ?? {};
  const files = [sizes.medium_large, sizes.large, sizes["1536x1536"]].filter(
    (file) => file?.source_url?.startsWith("https://") && file.width,
  );
  return {
    src: files.at(-1)?.source_url ?? media.source_url,
    srcset: files.map((file) => `${file?.source_url} ${file?.width}w`).join(", ") || undefined,
    alt: media.alt_text ?? "",
    width,
    height,
  };
}

function story(post: EditorialPost) {
  return {
    slug: post.slug,
    title: plainText(post.title.rendered),
    excerpt: plainText(post.excerpt.rendered),
    date: new Intl.DateTimeFormat("en", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(post.date)),
    // WordPress sends the site's local time, such as 2026-01-01T12:00:00.
    datetime: post.date,
    time: post.date.slice(11, 16),
    photo: photo(post._embedded?.["wp:featuredmedia"]?.[0]),
    link: post.link?.startsWith("https://") ? post.link : undefined,
    html: sanitizeHtml(post.content.rendered, {
      allowedTags: [...sanitizeHtml.defaults.allowedTags, "img"],
      allowedSchemes: ["https", "mailto"],
    }),
  };
}

// The homepage and getStaticPaths share one snapshot per build.
let snapshot: Promise<ReturnType<typeof story>[]> | undefined;

export function loadPosts() {
  snapshot ??= client.posts
    .list<EditorialPost>({ perPage: 6, orderBy: "date", _embed: "wp:featuredmedia" })
    .then(({ data }) => data.map(story));
  return snapshot;
}

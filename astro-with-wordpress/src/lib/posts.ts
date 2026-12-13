import { createWordPressClient, type WordPressPost } from "@spacefast/wordpress";
import { decode } from "html-entities";
import sanitizeHtml from "sanitize-html";

type EditorialPost = WordPressPost & {
  content: { rendered: string };
  date: string;
  excerpt: { rendered: string };
  title: { rendered: string };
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
    .list<EditorialPost>({ perPage: 6, orderBy: "date" })
    .then(({ data }) => data.map(story));
  return snapshot;
}

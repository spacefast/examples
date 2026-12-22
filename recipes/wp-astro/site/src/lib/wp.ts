import {
  createWordPressClient,
  type WordPressMedia,
  type WordPressPost,
  type WordPressTerm,
  type WordPressUser,
} from '@spacefast/wordpress';
import { decode } from 'html-entities';
import sanitizeHtml from 'sanitize-html';
import { WP_API_BASE, POST_LIMIT } from '../config.ts';

const wordpress = createWordPressClient(WP_API_BASE);

export interface Post {
  id: number;
  slug: string;
  title: string;
  date: Date;
  excerptHtml: string;
  contentHtml: string;
  /** The story's first paragraphs as plain text, for the front page. */
  opening: string[];
  author: { name: string; avatar?: string };
  image?: { url: string; alt: string };
  categories: string[];
  readingMinutes: number;
}

type EmbeddedPost = WordPressPost & {
  jetpack_featured_media_url?: string;
  _embedded?: {
    author?: WordPressUser[];
    'wp:featuredmedia'?: (WordPressMedia & {
      media_details?: { sizes?: Record<string, { source_url: string }> };
    })[];
    'wp:term'?: (WordPressTerm & { taxonomy: string })[][];
  };
} & Required<Pick<WordPressPost, 'date' | 'title' | 'excerpt' | 'content'>>;

function articleHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img'],
    allowedSchemes: ['https', 'mailto'],
  });
}

function plain(html: string): string {
  const text = sanitizeHtml(html, { allowedTags: ['p', 'br', 'li'], allowedAttributes: {} });
  return decode(text.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function readingMinutes(html: string): number {
  const words = plain(html).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

// Articles often start with a one-line notice or a picture, so skip very short paragraphs.
function opening(content: string, excerpt: string): string[] {
  const paragraphs = [...content.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)]
    .map((match) => plain(match[1]))
    .filter((text) => text.length > 80);
  return paragraphs.length > 0 ? paragraphs.slice(0, 3) : [plain(excerpt).replace(/\s*\[…\]$/, '…')].filter(Boolean);
}

function normalise(p: EmbeddedPost): Post {
  const embedded = p._embedded ?? {};
  const author = embedded.author?.[0];
  const media = embedded['wp:featuredmedia']?.[0];

  const imageUrl = media?.media_details?.sizes?.large?.source_url || media?.source_url || p.jetpack_featured_media_url;
  const title = plain(p.title.rendered) || 'Untitled';

  const categories =
    embedded['wp:term']
      ?.flat()
      .filter((t) => t?.taxonomy === 'category' && t.name)
      .map((t) => decode(t.name)) ?? [];

  return {
    id: p.id,
    slug: p.slug,
    title,
    date: new Date(p.date),
    excerptHtml: articleHtml(p.excerpt.rendered),
    contentHtml: articleHtml(p.content.rendered),
    opening: opening(p.content.rendered, p.excerpt.rendered),
    author: {
      name: author?.name ?? 'WordPress',
      avatar: author?.avatar_urls?.['96'] ?? author?.avatar_urls?.['48'],
    },
    image: imageUrl ? { url: imageUrl, alt: media?.alt_text || title } : undefined,
    categories,
    readingMinutes: readingMinutes(p.content.rendered),
  };
}

// The index and getStaticPaths share the same posts, even when both start at once.
let snapshot: Promise<Post[]> | undefined;

export function getPosts(): Promise<Post[]> {
  snapshot ??= wordpress.posts
    .list<EmbeddedPost>({ perPage: POST_LIMIT, _embed: true })
    .then(({ data }) => data.map(normalise));
  return snapshot;
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

/** WordPress often repeats the featured image at the top of the article. */
export function showsOwnImage(post: Post): boolean {
  const file = post.image?.url.split('/').pop()?.replace(/(-scaled)?(-\d+x\d+)?\.\w+(\?.*)?$/, '');
  return Boolean(file && post.contentHtml.slice(0, 3000).includes(file));
}

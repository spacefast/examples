// The SDK accepts the public HTTPS site URL or its WordPress REST root.
export const WP_API_BASE = import.meta.env?.WORDPRESS_URL?.trim() || 'https://wordpress.org/news';

export const BLOG_TITLE = 'The WordPress Dispatch';

export const TAGLINE = 'News, releases, and field notes from the open web.';

export const ACCENT = '#0b6e4f';

// How many posts to pull at build time.
export const POST_LIMIT = 12;

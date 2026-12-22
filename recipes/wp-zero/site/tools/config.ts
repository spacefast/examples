// The three answers the recipe asks for. Change them, run `bun run build`, and
// the whole site re-fetches and re-skins.

/**
 * Any public WordPress site. Accepts a site URL, a `/wp-json` root or a
 * `/wp-json/wp/v2` root.
 *
 * Override for one build without editing this file: `WORDPRESS_URL=… bun run build`.
 */
export const WORDPRESS_URL = process.env.WORDPRESS_URL || "https://wordpress.org/news";

/** The publication. Used in the masthead and page titles. */
export const SITE_NAME = "Broadsheet";

export const SITE_TAGLINE = "News and dispatches from WordPress.org.";

/** The cover color for articles without a photo. Others take it from the photo. */
export const ACCENT = "#a8321f";

/** How many posts to pull at build time. WordPress caps `per_page` at 100. */
export const POST_LIMIT = 18;

/** The recipe slug, for the shared Spacefast badge. */
export const BADGE_SLUG = "wp-zero";

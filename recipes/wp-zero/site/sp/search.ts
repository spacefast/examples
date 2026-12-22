import { query } from "spacepress";
import { articles } from "./articles";
import { cleanQuery, findArticles } from "./shared";

// The index is written by the build, so searching never calls WordPress.
export const searchArticles = query(
  { access: "anyone", agents: false },
  async (_ctx, input: { q?: string }) => {
    const text = cleanQuery(input.q ?? "");
    return { query: text, indexed: articles.length, results: findArticles(articles, text) };
  },
);

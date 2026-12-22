// Used by the build, the browser and the server, so all three agree.

// The database stores the name. Some MySQL collations treat different emoji as equal.
export const reactionKinds = [
  { name: "clap", emoji: "👏", label: "Applause" },
  { name: "fire", emoji: "🔥", label: "Fire" },
  { name: "wow", emoji: "🤯", label: "Mind blown" },
  { name: "love", emoji: "❤️", label: "Love this" },
];

export type SearchDocument = {
  slug: string;
  url: string;
  title: string;
  excerpt: string;
  categories: string[];
  /** Title, excerpt and body, already passed through `searchText`. */
  text: string;
};

export type SearchHit = { title: string; excerpt: string; url: string };

const maxQuery = 80;
const maxHits = 8;

export function cleanQuery(query: string): string {
  return query.replace(/\s+/g, " ").trim().slice(0, maxQuery).trim();
}

export function searchText(value: string): string {
  return value.toLowerCase().replace(/[‘’]/g, "'");
}

/** Keeps "7.2" and "don't" whole, and drops single characters. */
function words(query: string): string[] {
  return searchText(query)
    .split(/[^\p{L}\p{N}.']+/u)
    .map((word) => word.replace(/^[.']+|[.']+$/g, ""))
    .filter((word) => word.length > 1);
}

/** Every word has to appear. A title match counts most, then a category, then the body. */
export function findArticles(documents: SearchDocument[], query: string): SearchHit[] {
  const wanted = words(cleanQuery(query));
  if (wanted.length === 0) return [];

  const found: { score: number; position: number; hit: SearchHit }[] = [];
  documents.forEach((entry, position) => {
    if (!wanted.every((word) => entry.text.includes(word))) return;
    const title = searchText(entry.title);
    const categories = searchText(entry.categories.join(" "));
    let score = 0;
    for (const word of wanted) {
      if (title.includes(word)) score += 10;
      if (categories.includes(word)) score += 4;
    }
    if (wanted.length > 1 && title.includes(wanted.join(" "))) score += 15;
    found.push({
      score,
      position,
      hit: { title: entry.title, excerpt: entry.excerpt, url: entry.url },
    });
  });

  // Documents are newest first, so equal scores keep that order.
  found.sort((left, right) => right.score - left.score || left.position - right.position);
  return found.slice(0, maxHits).map((entry) => entry.hit);
}

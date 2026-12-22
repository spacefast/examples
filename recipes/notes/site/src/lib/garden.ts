import { getCollection, type CollectionEntry } from 'astro:content';
import { slugify } from './slugify.mjs';

export type Note = CollectionEntry<'notes'>;
export type Status = 'planted' | 'growing' | 'evergreen';

export const STATUS_META: Record<Status, { label: string; glyph: string; blurb: string }> = {
  planted: { label: 'Planted', stage: 'Planted (draft)', blurb: 'Early draft, still rough.' },
  growing: { label: 'Growing', stage: 'Growing (in revision)', blurb: 'Revised a few times, still changing.' },
  evergreen: { label: 'Evergreen', stage: 'Evergreen (settled)', blurb: 'Settled, linked across notes, kept current.' },
};

export const STATUS_ORDER: Record<Status, number> = { evergreen: 0, growing: 1, planted: 2 };
const WIKILINK = /\[\[([^\]]+?)\]\]/g;

/** All notes, newest-tended first. */
export async function allNotes(): Promise<Note[]> {
  const notes = await getCollection('notes');
  return notes.sort((a, b) => b.data.updated.getTime() - a.data.updated.getTime());
}

/** Pull the target slugs a note links to (resolved against notes that exist). */
function outgoingSlugs(note: Note, valid: Set<string>): string[] {
  const found = new Set<string>();
  let m: RegExpExecArray | null;
  WIKILINK.lastIndex = 0;
  while ((m = WIKILINK.exec(note.body ?? '')) !== null) {
    const target = m[1].split('|')[0].trim();
    const slug = slugify(target);
    if (valid.has(slug) && slug !== note.id) found.add(slug);
  }
  return [...found];
}

export interface GardenGraph {
  /** node slug -> the notes that link TO it */
  backlinks: Map<string, Note[]>;
  /** node slug -> the notes it links OUT to */
  outgoing: Map<string, Note[]>;
  edges: { source: string; target: string }[];
}

/** Build the full link graph in one pass so pages can read both directions. */
export async function buildGraph(notes?: Note[]): Promise<GardenGraph> {
  const list = notes ?? (await allNotes());
  const valid = new Set(list.map((n) => n.id));
  const bySlug = new Map(list.map((n) => [n.id, n]));

  const backlinks = new Map<string, Note[]>();
  const outgoing = new Map<string, Note[]>();
  const edges: { source: string; target: string }[] = [];
  list.forEach((n) => {
    backlinks.set(n.id, []);
    outgoing.set(n.id, []);
  });

  for (const note of list) {
    const targets = outgoingSlugs(note, valid);
    outgoing.set(
      note.id,
      targets.map((t) => bySlug.get(t)!).filter(Boolean),
    );
    for (const t of targets) {
      backlinks.get(t)!.push(note);
      edges.push({ source: note.id, target: t });
    }
  }

  // De-dupe edges that exist in both directions for the undirected graph view.
  return { backlinks, outgoing, edges };
}

/** Lower-case text the filter on the home page searches. */
export function searchText(note: Note): string {
  return `${note.data.title} ${note.data.summary} ${stripMarkdown(note.body ?? '')}`.toLowerCase();
}

function stripMarkdown(src: string): string {
  return src
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[\[([^\]]+?)\]\]/g, (_, t) => t.split('|').pop()!.trim())
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------------------------------------------------------------------------
// The glasshouse: the link graph drawn as plants, laid out once at build time.
// Left to right is the order notes were planted, height is the growth stage, and
// every link to or from a note is one leaf. The browser only highlights.
// ---------------------------------------------------------------------------
export const HOUSE = { width: 1280, height: 620, ground: 560, eaves: 150, ridge: 24 };

export interface Plant {
  slug: string;
  title: string;
  status: Status;
  x: number;
  y: number;
  leaves: number;
}
export interface Vine {
  source: string;
  target: string;
}

/** Links between notes, counted once even when both notes link to each other. */
export function vines(graph: GardenGraph): Vine[] {
  const seen = new Set<string>();
  return graph.edges.filter((e) => {
    const key = [e.source, e.target].sort().join('::');
    return !seen.has(key) && seen.add(key);
  });
}

export function plantHouse(notes: Note[], links: Vine[]): Plant[] {
  const byPlanted = [...notes].sort(
    (a, b) =>
      a.data.planted.getTime() - b.data.planted.getTime() || a.data.title.localeCompare(b.data.title),
  );
  const left = 150;
  const step = (HOUSE.width - left - 70) / Math.max(1, byPlanted.length - 1);
  const top: Record<Status, number> = { evergreen: 236, growing: 356, planted: 474 };
  return byPlanted.map((n, i) => {
    const leaves = links.filter((e) => e.source === n.id || e.target === n.id).length;
    return {
      slug: n.id,
      title: n.data.title,
      status: n.data.status,
      x: Math.round(left + i * step),
      // Neighbours sit a little higher or lower so their labels stay apart.
      y: top[n.data.status] + (i % 2 ? 16 : -10),
      leaves,
    };
  });
}

/** Break a title into short lines for a label. */
export function labelLines(title: string, max = 14): string[] {
  const lines: string[] = [];
  for (const word of title.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

import { createHash } from "node:crypto";
import { f, mutation, query, table, type MutationCtx } from "spacepress";
import { HttpError } from "spacepress/server";
import { articles } from "./articles";
import { reactionKinds } from "./shared";

// The unique index allows one row per reader, reaction and article.
export const reactions = table(
  { article: f.text().max(120), name: f.text().max(10), reader: f.text().max(64) },
  {
    agents: false,
    access: { read: false, create: false, update: false, delete: false },
    softDelete: false,
    revisions: false,
  },
).index(["article", "name", "reader"], { unique: true });

// Open pages subscribe to this row and count again when its stamp changes.
export const pulses = table(
  {
    article: f.text().max(120),
    stamp: f.text().max(36),
    // Every row records the account that wrote it. Keep that out of the public read.
    author: f.integer().optional().access({ read: false }),
  },
  {
    agents: false,
    access: { read: "anyone", create: false, update: false, delete: false },
    softDelete: false,
    revisions: false,
  },
).index(["article"]);

async function announce(ctx: MutationCtx, article: string) {
  const stamp = crypto.randomUUID();
  const row = await ctx.db.system.pulses.get({ article });
  if (row) await ctx.db.system.pulses.update(row.id, { stamp });
  else await ctx.db.system.pulses.create({ article, stamp });
}

function checkArticle(article: string) {
  if (!articles.some((entry) => entry.slug === article)) {
    throw new HttpError(404, "unknown_article", "That article doesn't exist.", "/article");
  }
}

// The browser keeps a random key and sends it with each request. Only this hash is
// stored, it differs from article to article, and no response includes either one.
function readerHash(article: string, key: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(key)) {
    throw new HttpError(422, "invalid_input", "Reload the page and try again.", "/reader");
  }
  return createHash("sha256").update(`${article}:${key}`).digest("hex") as string;
}

export const articleReactions = query(
  { access: "anyone", agents: false },
  async (ctx, input: { article: string; reader?: string }) => {
    const { article } = input;
    checkArticle(article);
    const reader = input.reader ? readerHash(article, input.reader) : "";
    const tallies: { name: string; count: number; mine: boolean }[] = [];
    for (const { name } of reactionKinds) {
      const count = await ctx.db.system.reactions.count({ where: { article, name } });
      const mine = reader ? await ctx.db.system.reactions.count({ where: { article, name, reader } }) : 0;
      tallies.push({ name, count, mine: mine > 0 });
    }
    return tallies;
  },
);

// Takes the state the reader wants, so sending it twice changes nothing.
export const react = mutation(
  { access: "anyone", rateLimit: "30/min", agents: false },
  async (ctx, input: { article: string; name: string; on: boolean; reader: string }) => {
    const { article, name, on } = input;
    checkArticle(article);
    if (!reactionKinds.some((kind) => kind.name === name)) {
      throw new HttpError(422, "invalid_input", "Pick one of the reactions.", "/name");
    }
    const reader = readerHash(article, input.reader);
    const held = await ctx.db.system.reactions.get({ article, name, reader });
    if (on && !held) {
      await ctx.db.system.reactions.create({ article, name, reader });
      await announce(ctx, article);
    }
    if (!on && held) {
      await ctx.db.system.reactions.delete(held.id);
      await announce(ctx, article);
    }
    return { on };
  },
);

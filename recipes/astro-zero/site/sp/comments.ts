import { createHash } from "node:crypto";
import { f, mutation, query, table, type MutationCtx } from "spacepress";
import { HttpError } from "spacepress/server";
import { bodyMax, nameMax, posts, reactionNames } from "./shared";

export const comments = table(
  {
    post: f.text().max(120),
    name: f.text().max(nameMax),
    body: f.text({ multiline: true }).max(bodyMax),
    reader: f.text().max(64).access({ read: false }),
    hidden: f.boolean().default(false),
    createdAt: f.timestamp().defaultNow(),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
).index(["post", "hidden"]);

// The unique index allows one row per reader, reaction and post.
export const reactions = table(
  { post: f.text().max(120), name: f.text().max(10), reader: f.text().max(64) },
  { agents: false, access: { read: false, create: false, update: false, delete: false }, softDelete: false, revisions: false },
).index(["post", "name", "reader"], { unique: true });

// Open pages subscribe to this row and read the thread again when its stamp changes.
export const threads = table(
  {
    post: f.text().max(120),
    stamp: f.text().max(36),
    author: f.integer().optional().access({ read: false }),
  },
  { agents: false, access: { read: "anyone", create: false, update: false, delete: false }, revisions: false },
).index(["post"]);

async function announce(ctx: MutationCtx, post: string) {
  const stamp = crypto.randomUUID();
  const row = await ctx.db.system.threads.get({ post });
  if (row) await ctx.db.system.threads.update(row.id, { stamp });
  else await ctx.db.system.threads.create({ post, stamp });
}

function checkPost(post: string) {
  if (!posts.includes(post)) throw new HttpError(404, "unknown_post", "That post doesn't exist.", "/post");
}

// The browser keeps a random key and sends it with each request. Only this hash is
// stored, it differs from post to post, and no response includes either one.
function readerHash(post: string, key: string) {
  if (!/^[0-9a-f-]{36}$/.test(key)) {
    throw new HttpError(422, "invalid_input", "Reload the page and try again.", "/reader");
  }
  return createHash("sha256").update(`${post}:${key}`).digest("hex") as string;
}

export const thread = query(
  { access: "anyone", agents: false },
  async (ctx, input: { post: string; reader?: string }) => {
    checkPost(input.post);
    const reader = input.reader ? readerHash(input.post, input.reader) : "";
    const visible = { post: input.post, hidden: false };
    const newest = await ctx.db.system.comments.list({ where: visible, orderBy: { id: "desc" }, limit: 100 });
    const tallies: { name: string; count: number; mine: boolean }[] = [];
    for (const name of reactionNames) {
      const count = await ctx.db.system.reactions.count({ where: { post: input.post, name } });
      const mine = reader ? await ctx.db.system.reactions.count({ where: { post: input.post, name, reader } }) : 0;
      tallies.push({ name, count, mine: mine > 0 });
    }
    return {
      total: await ctx.db.system.comments.count({ where: visible }),
      comments: newest.reverse().map((row) => ({
        id: row.id,
        name: row.name,
        body: row.body,
        createdAt: row.createdAt,
        mine: reader !== "" && row.reader === reader,
      })),
      reactions: tallies,
    };
  },
);

export const addComment = mutation(
  { access: "anyone", rateLimit: "10/min", agents: false },
  async (ctx, input: { post: string; name: string; body: string; reader: string; submissionId: string }) => {
    checkPost(input.post);
    const reader = readerHash(input.post, input.reader);
    const name = input.name.replace(/\s+/g, " ").trim() || "Anonymous";
    const body = input.body.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    if (name.length > nameMax) {
      throw new HttpError(422, "invalid_input", `Use a name of ${nameMax} characters or fewer.`, "/name");
    }
    if (!body) throw new HttpError(422, "invalid_input", "Write a comment first.", "/body");
    if (body.length > bodyMax) {
      throw new HttpError(422, "invalid_input", `Keep it to ${bodyMax} characters or fewer.`, "/body");
    }
    if (!/^[0-9a-f-]{36}$/.test(input.submissionId)) {
      throw new HttpError(422, "invalid_input", "Reload the page and try again.", "/submissionId");
    }
    // A retry of the same submission returns the first result instead of a second comment.
    return await ctx.once(`comment:${input.submissionId}`, async () => {
      const row = await ctx.db.system.comments.create({ post: input.post, name, body, reader });
      await announce(ctx, input.post);
      return { id: row.id };
    });
  },
);

// Takes the state the reader wants, so sending it twice changes nothing.
export const react = mutation(
  { access: "anyone", rateLimit: "30/min", agents: false },
  async (ctx, input: { post: string; name: string; on: boolean; reader: string }) => {
    checkPost(input.post);
    if (!reactionNames.includes(input.name)) {
      throw new HttpError(422, "invalid_input", "Pick one of the reactions.", "/name");
    }
    const reader = readerHash(input.post, input.reader);
    const held = await ctx.db.system.reactions.get({ post: input.post, name: input.name, reader });
    if (input.on && !held) {
      await ctx.db.system.reactions.create({ post: input.post, name: input.name, reader });
      await announce(ctx, input.post);
    }
    if (!input.on && held) {
      await ctx.db.system.reactions.delete(held.id);
      await announce(ctx, input.post);
    }
    return { on: input.on };
  },
);

export const hideComment = mutation(
  { access: "editor", agents: false },
  async (ctx, input: { id: number; hide: string }) => {
    const row = await ctx.db.system.comments.update(input.id, { hidden: input.hide === "yes" });
    await announce(ctx, row.post);
    return { id: row.id };
  },
);

export const deleteComment = mutation(
  { access: "editor", agents: false, destructive: true },
  async (ctx, input: { id: number }) => {
    const row = await ctx.db.system.comments.delete(input.id);
    await announce(ctx, row.post);
    return { id: row.id };
  },
);

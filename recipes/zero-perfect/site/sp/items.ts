import { f, mutation, table, type MutationCtx, type User } from "spacepress";
import { HttpError } from "spacepress/server";

// Anyone who can open the Space can read the list. Only the mutations below write.
export const items = table(
  {
    title: f.text().min(1).max(160),
    done: f.boolean().default(false),
    // The public API at /wp-json/spacepress/v1/items leaves both of these out for visitors.
    ownerId: f.integer().access({ read: "authenticated" }),
    author: f.integer().optional().access({ read: false }),
  },
  { access: { read: "anyone", create: false, update: false, delete: false } },
);

export function canChange(user: User | null, item: { ownerId: number }) {
  if (!user) return false;
  return item.ownerId === user.id || user.role === "editor" || user.role === "admin";
}

function cleanTitle(value: string) {
  const title = value.trim();
  if (!title || title.length > 160) {
    throw new HttpError(422, "invalid_input", "Write 1 to 160 characters.", "/title");
  }
  return title;
}

// Every change to an existing item goes through this check.
async function changeable({ db, user }: MutationCtx, id: number) {
  const item = await db.items.get(id);
  if (!item) throw new HttpError(404, "not_found", "That item is no longer on the list.");
  if (!canChange(user, item)) {
    throw new HttpError(403, "not_yours", "You can only change items you added.");
  }
  return item;
}

export const addItem = mutation(
  { access: "authenticated", rateLimit: "20/min" },
  async (ctx, input: { title: string; submissionId: string }) => {
    const owner = ctx.user;
    if (!owner) throw new HttpError(401, "sign_in", "Sign in to add an item.");
    const title = cleanTitle(input.title);
    if (!/^[0-9a-f-]{36}$/.test(input.submissionId)) {
      throw new HttpError(422, "invalid_input", "Reload the page and try again.");
    }
    // Sending the same form again returns the first result instead of adding a second item.
    return await ctx.once(`add:${input.submissionId}`, async () => {
      const item = await ctx.db.system.items.create({ title, ownerId: owner.id });
      return { id: item.id };
    });
  },
);

export const renameItem = mutation(
  { access: "authenticated" },
  async (ctx, input: { id: number; title: string }) => {
    const item = await changeable(ctx, input.id);
    await ctx.db.system.items.update(item.id, { title: cleanTitle(input.title) });
    return { id: item.id };
  },
);

// The form sends the state it wants, so sending it twice changes nothing.
export const setDone = mutation(
  { access: "authenticated" },
  async (ctx, input: { id: number; done: boolean }) => {
    const item = await changeable(ctx, input.id);
    await ctx.db.system.items.update(item.id, { done: input.done });
    return { id: item.id, done: input.done };
  },
);

export const deleteItem = mutation(
  { access: "authenticated", destructive: true },
  async (ctx, input: { id: number }) => {
    const item = await changeable(ctx, input.id);
    await ctx.db.system.items.delete(item.id);
    return { id: item.id };
  },
);

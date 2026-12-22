import { f, mutation, query, table } from "spacepress";
import { HttpError } from "spacepress/server";

// A pledge counts toward the total once an organizer shows it from /inbox.
// No money moves here. Organizers collect it with their own payment link.
export const replies = table(
  {
    name: f.text().max(120),
    email: f.email().max(191),
    amount: f.integer(),
    note: f.text().max(80),
    anonymous: f.boolean().default(false),
    approved: f.boolean().default(false),
    createdAt: f.timestamp().defaultNow(),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
);

export const wall = query({ access: "anyone", agents: false }, async (ctx) => {
  const wall: { name: string; amount: number; note: string }[] = [];
  for (let offset = 0; ; offset += 100) {
    const page = await ctx.db.system.replies.list({
      where: { approved: true },
      columns: { name: true, amount: true, note: true, anonymous: true },
      orderBy: { id: "desc" },
      limit: 100,
      offset,
    });
    for (const row of page) {
      wall.push({
        name: row.anonymous ? "Anonymous" : row.name,
        amount: row.amount,
        note: row.anonymous ? "" : row.note,
      });
    }
    if (page.length < 100) break;
  }
  return wall;
});

export const saveReply = mutation(
  { access: "anyone", rateLimit: "10/min", agents: false },
  async (
    ctx,
    input: { name: string; email: string; amount: number; note: string; anonymous: boolean; submissionId: string },
  ) => {
    const reply = {
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      amount: input.amount,
      note: input.note.trim(),
      anonymous: input.anonymous,
    };
    if (!reply.name || reply.name.length > 120) {
      throw new HttpError(422, "invalid_input", "Enter a name of 120 characters or fewer.", "/name");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply.email) || reply.email.length > 191) {
      throw new HttpError(422, "invalid_input", "Enter a valid email address.", "/email");
    }
    if (!Number.isInteger(reply.amount) || reply.amount < 1 || reply.amount > 100000) {
      throw new HttpError(422, "invalid_input", "Pledge between $1 and $100,000.", "/amount");
    }
    if (reply.note.length > 80) {
      throw new HttpError(422, "invalid_input", "Use 80 characters or fewer.", "/note");
    }
    if (!/^[0-9a-f-]{36}$/.test(input.submissionId)) {
      throw new HttpError(422, "invalid_input", "Reload the page and try again.");
    }
    // A retry of the same submission returns the first result instead of a second row.
    return await ctx.once(`reply:${input.submissionId}`, async () => {
      await ctx.db.system.replies.create(reply);
      return { saved: true };
    });
  },
);

export const reviewReply = mutation(
  { access: "editor", agents: false },
  async (ctx, input: { id: number; show: string }) => {
    await ctx.db.system.replies.update(input.id, { approved: input.show === "yes" });
    return { id: input.id };
  },
);

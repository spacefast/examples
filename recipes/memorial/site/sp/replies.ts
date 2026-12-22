import { f, mutation, query, table } from "spacepress";
import { HttpError } from "spacepress/server";

// A memory stays private until someone in the family shows it from /inbox.
export const replies = table(
  {
    name: f.text().max(120),
    message: f.text({ multiline: true }).max(2000),
    approved: f.boolean().default(false),
    createdAt: f.timestamp().defaultNow(),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
);

export const wall = query({ access: "anyone", agents: false }, async (ctx) => {
  const memories = [];
  for (let offset = 0; ; offset += 100) {
    const rows = await ctx.db.system.replies.list({
      where: { approved: true },
      columns: { name: true, message: true },
      orderBy: { id: "desc" },
      limit: 100,
      offset,
    });
    for (const row of rows) memories.push(row);
    if (rows.length < 100) return memories;
  }
});

export const saveReply = mutation(
  { access: "anyone", rateLimit: "10/min", agents: false },
  async (ctx, input: { name: string; message: string; submissionId: string }) => {
    const reply = { name: input.name.trim(), message: input.message.trim() };
    if (!reply.name || reply.name.length > 120) {
      throw new HttpError(422, "invalid_input", "Enter a name of 120 characters or fewer.", "/name");
    }
    if (reply.message.length < 3 || reply.message.length > 2000) {
      throw new HttpError(422, "invalid_input", "Write between 3 and 2000 characters.", "/message");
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

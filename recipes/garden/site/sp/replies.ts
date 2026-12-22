import { f, mutation, table } from "spacepress";
import { HttpError } from "spacepress/server";

// Editors read replies at /inbox. Visitors can only add one through saveReply.
export const replies = table(
  {
    name: f.text().max(120),
    email: f.email().max(191),
    street: f.text().max(160),
    size: f.text().max(60),
    note: f.text({ multiline: true }).max(2000),
    createdAt: f.timestamp().defaultNow(),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
);

export const saveReply = mutation(
  { access: "anyone", rateLimit: "10/min", agents: false },
  async (ctx, input: { name: string; email: string; street: string; size: string; note: string; submissionId: string }) => {
    const reply = {
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      street: input.street.trim(),
      size: input.size.trim(),
      note: input.note.trim(),
    };
    if (!reply.name) throw new HttpError(422, "invalid_input", "Enter your name.", "/name");
    if (reply.name.length > 120) {
      throw new HttpError(422, "invalid_input", "Keep your name under 120 characters.", "/name");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply.email) || reply.email.length > 191) {
      throw new HttpError(422, "invalid_input", "Enter a valid email address.", "/email");
    }
    if (reply.street.length > 160) {
      throw new HttpError(422, "invalid_input", "Keep the street under 160 characters.", "/street");
    }
    if (reply.size.length > 60) {
      throw new HttpError(422, "invalid_input", "Keep the bed size under 60 characters.", "/size");
    }
    if (reply.note.length > 2000) {
      throw new HttpError(422, "invalid_input", "Keep notes under 2,000 characters.", "/note");
    }
    if (!/^[0-9a-f-]{36}$/.test(input.submissionId)) {
      throw new HttpError(422, "invalid_input", "Reload the page and join the plot waitlist again.");
    }
    // A retry of the same submission returns the first result instead of a second row.
    return await ctx.once(`reply:${input.submissionId}`, async () => {
      await ctx.db.system.replies.create(reply);
      return { saved: true };
    });
  },
);

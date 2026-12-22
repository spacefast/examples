import { f, mutation, table } from "spacepress";
import { HttpError } from "spacepress/server";

// Editors read replies at /inbox. Visitors can only add one through saveReply.
export const replies = table(
  {
    name: f.text().max(120),
    email: f.email().max(191),
    date: f.text().max(40),
    guests: f.text().max(20),
    notes: f.text({ multiline: true }).max(2000),
    createdAt: f.timestamp().defaultNow(),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
);

export const saveReply = mutation(
  { access: "anyone", rateLimit: "10/min", agents: false },
  async (ctx, input: { name: string; email: string; date: string; guests: string; notes: string; submissionId: string }) => {
    const reply = {
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      date: input.date.trim(),
      guests: input.guests.trim(),
      notes: input.notes.trim(),
    };
    if (!reply.name) throw new HttpError(422, "invalid_input", "Enter your name.", "/name");
    if (reply.name.length > 120) {
      throw new HttpError(422, "invalid_input", "Keep your name under 120 characters.", "/name");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply.email) || reply.email.length > 191) {
      throw new HttpError(422, "invalid_input", "Enter a valid email address.", "/email");
    }
    if (!reply.date) throw new HttpError(422, "invalid_input", "Pick a preferred date.", "/date");
    if (reply.date.length > 40) {
      throw new HttpError(422, "invalid_input", "Keep the date under 40 characters.", "/date");
    }
    if (reply.guests.length > 20) {
      throw new HttpError(422, "invalid_input", "Keep the guest count under 20 characters.", "/guests");
    }
    if (reply.notes.length > 2000) {
      throw new HttpError(422, "invalid_input", "Keep notes under 2,000 characters.", "/notes");
    }
    if (!/^[0-9a-f-]{36}$/.test(input.submissionId)) {
      throw new HttpError(422, "invalid_input", "Reload the page and request the back room again.");
    }
    // A retry of the same submission returns the first result instead of a second row.
    return await ctx.once(`reply:${input.submissionId}`, async () => {
      await ctx.db.system.replies.create(reply);
      return { saved: true };
    });
  },
);

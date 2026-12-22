import { f, mutation, table } from "spacepress";
import { HttpError } from "spacepress/server";

// Editors read replies at /inbox. Visitors can only add one through saveReply.
export const replies = table(
  {
    name: f.text().max(120),
    email: f.email().max(191),
    school: f.text().max(160),
    experience: f.text().max(80),
    event: f.text().max(4), // its year
    list: f.select(["registration", "waitlist"]),
    createdAt: f.timestamp().defaultNow(),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
);

export const saveReply = mutation(
  { access: "anyone", rateLimit: "10/min", agents: false },
  async (ctx, input: { name: string; email: string; school: string; experience: string; event: string; list: "registration" | "waitlist"; submissionId: string }) => {
    const reply = {
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      school: input.school.trim(),
      experience: input.experience.trim(),
      event: input.event,
      list: input.list,
    };
    if (!/^\d{4}$/.test(reply.event) || !["registration", "waitlist"].includes(reply.list)) {
      throw new HttpError(422, "invalid_input", "Reload the page and try again.");
    }
    if (!reply.name) throw new HttpError(422, "invalid_input", "Enter your name.", "/name");
    if (reply.name.length > 120) {
      throw new HttpError(422, "invalid_input", "Use 120 characters or fewer.", "/name");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply.email) || reply.email.length > 191) {
      throw new HttpError(422, "invalid_input", "Enter a valid email address.", "/email");
    }
    if (reply.school.length > 160) {
      throw new HttpError(422, "invalid_input", "Use 160 characters or fewer.", "/school");
    }
    if (reply.experience.length > 80) {
      throw new HttpError(422, "invalid_input", "Use 80 characters or fewer.", "/experience");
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

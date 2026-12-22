import { f, mutation, table } from "spacepress";
import { HttpError } from "spacepress/server";

// Editors read replies at /inbox. Visitors can only add one through saveReply.
export const replies = table(
  {
    name: f.text().max(120),
    phone: f.text().max(40),
    email: f.email().max(191),
    date: f.text().max(40),
    time: f.text().max(40),
    message: f.text({ multiline: true }).max(2000),
    createdAt: f.timestamp().defaultNow(),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
);

export const saveReply = mutation(
  { access: "anyone", rateLimit: "10/min", agents: false },
  async (ctx, input: { name: string; phone: string; email: string; date: string; time: string; message: string; submissionId: string }) => {
    const reply = {
      name: input.name.trim(),
      phone: input.phone.trim(),
      email: input.email.trim().toLowerCase(),
      date: input.date.trim(),
      time: input.time.trim(),
      message: input.message.trim(),
    };
    if (!reply.name) throw new HttpError(422, "invalid_input", "Enter your name.", "/name");
    if (reply.name.length > 120) {
      throw new HttpError(422, "invalid_input", "Use 120 characters or fewer.", "/name");
    }
    if (!reply.phone) throw new HttpError(422, "invalid_input", "Enter a phone number.", "/phone");
    if (reply.phone.length > 40) {
      throw new HttpError(422, "invalid_input", "Use 40 characters or fewer.", "/phone");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply.email) || reply.email.length > 191) {
      throw new HttpError(422, "invalid_input", "Enter a valid email address.", "/email");
    }
    if (!reply.date) throw new HttpError(422, "invalid_input", "Choose a date.", "/date");
    if (reply.date.length > 40) {
      throw new HttpError(422, "invalid_input", "Use 40 characters or fewer.", "/date");
    }
    if (reply.time.length > 40) {
      throw new HttpError(422, "invalid_input", "Use 40 characters or fewer.", "/time");
    }
    if (reply.message.length > 2000) {
      throw new HttpError(422, "invalid_input", "Use 2000 characters or fewer.", "/message");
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

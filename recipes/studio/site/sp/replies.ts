import { f, mutation, table } from "spacepress";
import { HttpError } from "spacepress/server";

// Editors read replies at /inbox. Visitors can only add one through saveReply.
export const replies = table(
  {
    name: f.text().max(120),
    email: f.email().max(191),
    projectType: f.text().max(120),
    message: f.text({ multiline: true }).max(5000),
    createdAt: f.timestamp().defaultNow(),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
);

export const saveReply = mutation(
  { access: "anyone", rateLimit: "10/min", agents: false },
  async (ctx, input: { name: string; email: string; projectType: string; message: string; submissionId: string }) => {
    const reply = {
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      projectType: input.projectType.trim(),
      message: input.message.trim(),
    };
    if (!reply.name) throw new HttpError(422, "invalid_input", "Enter your name.", "/name");
    if (reply.name.length > 120) {
      throw new HttpError(422, "invalid_input", "Use 120 characters or fewer.", "/name");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply.email) || reply.email.length > 191) {
      throw new HttpError(422, "invalid_input", "Enter a valid email address.", "/email");
    }
    if (!reply.projectType) throw new HttpError(422, "invalid_input", "Select a project type.", "/projectType");
    if (reply.projectType.length > 120) {
      throw new HttpError(422, "invalid_input", "Use 120 characters or fewer.", "/projectType");
    }
    if (!reply.message) throw new HttpError(422, "invalid_input", "Enter a short project description.", "/message");
    if (reply.message.length > 5000) {
      throw new HttpError(422, "invalid_input", "Use 5000 characters or fewer.", "/message");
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

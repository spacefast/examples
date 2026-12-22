import { f, mutation, table } from "spacepress";
import { HttpError } from "spacepress/server";

// Every message is saved here. Admins read them at /contact/inbox.
// Only the mutations below write to the table.
export const contactMessages = table(
  {
    name: f.text().max(120),
    email: f.email(),
    message: f.text({ multiline: true }).max(5000),
    reviewed: f.boolean().default(false),
    createdAt: f.timestamp().defaultNow(),
  },
  { agents: false, access: { read: "admin", create: false, update: false, delete: false } },
);

// The form posts here. Its fields are the handler's second parameter type, checked
// before the handler runs; an HttpError naming a field shows beside it.
export const sendContactMessage = mutation(
  { access: "anyone", rateLimit: "5/min", agents: false },
  async (ctx, input: { name: string; email: string; message: string; submissionId: string }) => {
    const name = input.name.trim();
    const message = input.message.trim();
    if (!name || name.length > 120) {
      throw new HttpError(422, "invalid_input", "Use a name of 1 to 120 characters.", "/name");
    }
    if (!input.email.includes("@")) {
      throw new HttpError(422, "invalid_input", "Enter an email address.", "/email");
    }
    if (!message || message.length > 5000) {
      throw new HttpError(422, "invalid_input", "Write 1 to 5000 characters.", "/message");
    }
    if (!/^[0-9a-f-]{36}$/.test(input.submissionId)) {
      throw new HttpError(422, "invalid_input", "Reload the form and try again.");
    }
    // Sending the same form again returns the first result instead of saving a second row.
    return await ctx.once(`contact:${input.submissionId}`, async () => {
      const row = await ctx.db.system.contactMessages.create({ name, email: input.email, message });
      return { id: row.id };
    });
  },
);

export const reviewContactMessage = mutation(
  { access: "admin", agents: false },
  async (ctx, input: { id: number }) => {
    await ctx.db.system.contactMessages.update(input.id, { reviewed: true });
    return { id: input.id };
  },
);

import { f, mutation, table } from "spacepress";
import { HttpError } from "spacepress/server";

// Every message lands in your database first, so nothing is lost if mail is slow.
// Only admins read it; only the mutation below writes it.
export const contactMessages = table(
  {
    name: f.text().max(120),
    email: f.email(),
    message: f.text({ multiline: true }).max(5000),
    createdAt: f.timestamp().defaultNow(),
  },
  { access: { read: "admin", create: false, update: false, delete: false } },
);

// The form posts here. Its fields are the handler's second parameter type, checked
// before the handler runs; an HttpError naming a field shows beside it.
export const sendContactMessage = mutation(
  { access: "anyone", rateLimit: "5/min" },
  async (ctx, input: { name: string; email: string; message: string }) => {
    if (input.name.length > 120) {
      throw new HttpError(422, "invalid_input", "Keep your name under 120 characters", "/name");
    }
    if (!input.email.includes("@")) {
      throw new HttpError(422, "invalid_input", "Enter an email address", "/email");
    }
    if (input.message.length > 5000) {
      throw new HttpError(422, "invalid_input", "Keep your message under 5000 characters", "/message");
    }
    const row = await ctx.db.system.contactMessages.create(input);
    await ctx.mail.send({
      // Change this to the inbox that should get new messages.
      to: "you@example.com",
      replyTo: input.email,
      subject: `New message from ${input.name}`,
      text: input.message,
    });
    return { id: row.id };
  },
);

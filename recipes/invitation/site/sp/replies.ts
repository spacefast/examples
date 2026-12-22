import { f, mutation, table } from "spacepress";
import { HttpError } from "spacepress/server";

// Editors read replies at /inbox. Visitors can only add one through saveReply.
export const replies = table(
  {
    wedding: f.text().max(10), // its date
    name: f.text().max(120),
    email: f.email().max(191),
    attendance: f.text().max(20),
    guests: f.text().max(4),
    meal: f.text().max(80),
    song: f.text().max(200),
    note: f.text({ multiline: true }).max(2000),
    createdAt: f.timestamp().defaultNow(),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
);

export const saveReply = mutation(
  { access: "anyone", rateLimit: "10/min", agents: false },
  async (ctx, input: { wedding: string; name: string; email: string; attendance: string; guests: string; meal: string; song: string; note: string; submissionId: string }) => {
    const reply = {
      wedding: input.wedding,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      attendance: input.attendance.trim(),
      guests: input.guests.trim(),
      meal: input.meal.trim(),
      song: input.song.trim(),
      note: input.note.trim(),
    };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(reply.wedding)) {
      throw new HttpError(422, "invalid_input", "Reload the page and try again.");
    }
    if (!reply.name) throw new HttpError(422, "invalid_input", "Enter your name.", "/name");
    if (reply.name.length > 120) {
      throw new HttpError(422, "invalid_input", "Use 120 characters or fewer.", "/name");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply.email) || reply.email.length > 191) {
      throw new HttpError(422, "invalid_input", "Enter a valid email address.", "/email");
    }
    if (!reply.attendance) throw new HttpError(422, "invalid_input", "Choose an option.", "/attendance");
    if (reply.attendance.length > 20) {
      throw new HttpError(422, "invalid_input", "Use 20 characters or fewer.", "/attendance");
    }
    if (reply.guests.length > 4) {
      throw new HttpError(422, "invalid_input", "Use 4 characters or fewer.", "/guests");
    }
    if (reply.meal.length > 80) {
      throw new HttpError(422, "invalid_input", "Use 80 characters or fewer.", "/meal");
    }
    if (reply.song.length > 200) {
      throw new HttpError(422, "invalid_input", "Use 200 characters or fewer.", "/song");
    }
    if (reply.note.length > 2000) {
      throw new HttpError(422, "invalid_input", "Use 2000 characters or fewer.", "/note");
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

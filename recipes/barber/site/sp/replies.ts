import { f, mutation, table } from "spacepress";
import { HttpError } from "spacepress/server";

// Editors read replies at /inbox. Visitors can only add one through saveReply.
export const replies = table(
  {
    name: f.text().max(120),
    phone: f.text().max(40),
    service: f.text().max(120),
    barber: f.text().max(120),
    when: f.text().max(200),
    createdAt: f.timestamp().defaultNow(),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
);

export const saveReply = mutation(
  { access: "anyone", rateLimit: "10/min", agents: false },
  async (ctx, input: { name: string; phone: string; service: string; barber: string; when: string; submissionId: string }) => {
    const reply = {
      name: input.name.trim(),
      phone: input.phone.trim(),
      service: input.service.trim(),
      barber: input.barber.trim(),
      when: input.when.trim(),
    };
    if (!reply.name) throw new HttpError(422, "invalid_input", "Tell us your name.", "/name");
    if (reply.name.length > 120) {
      throw new HttpError(422, "invalid_input", "Use 120 characters or fewer.", "/name");
    }
    if (!reply.phone) throw new HttpError(422, "invalid_input", "Add a phone number.", "/phone");
    if (reply.phone.length > 40) {
      throw new HttpError(422, "invalid_input", "Use 40 characters or fewer.", "/phone");
    }
    if (!reply.service) throw new HttpError(422, "invalid_input", "Pick a service.", "/service");
    if (reply.service.length > 120) {
      throw new HttpError(422, "invalid_input", "Use 120 characters or fewer.", "/service");
    }
    if (reply.barber.length > 120) {
      throw new HttpError(422, "invalid_input", "Use 120 characters or fewer.", "/barber");
    }
    if (reply.when.length > 200) {
      throw new HttpError(422, "invalid_input", "Use 200 characters or fewer.", "/when");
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

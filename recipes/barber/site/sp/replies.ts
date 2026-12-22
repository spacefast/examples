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
    if (!reply.name) throw new HttpError(422, "invalid_input", "Enter your name.", "/name");
    if (reply.name.length > 120) {
      throw new HttpError(422, "invalid_input", "Keep your name under 120 characters.", "/name");
    }
    if (!reply.phone) throw new HttpError(422, "invalid_input", "Enter a phone number.", "/phone");
    if (reply.phone.length > 40) {
      throw new HttpError(422, "invalid_input", "Keep the phone number under 40 characters.", "/phone");
    }
    if (!reply.service) throw new HttpError(422, "invalid_input", "Choose a service.", "/service");
    if (reply.service.length > 120) {
      throw new HttpError(422, "invalid_input", "Keep the service under 120 characters.", "/service");
    }
    if (reply.barber.length > 120) {
      throw new HttpError(422, "invalid_input", "Keep the barber name under 120 characters.", "/barber");
    }
    if (reply.when.length > 200) {
      throw new HttpError(422, "invalid_input", "Keep the preferred time under 200 characters.", "/when");
    }
    if (!/^[0-9a-f-]{36}$/.test(input.submissionId)) {
      throw new HttpError(422, "invalid_input", "Reload the page and book your chair again.");
    }
    // A retry of the same submission returns the first result instead of a second row.
    return await ctx.once(`reply:${input.submissionId}`, async () => {
      await ctx.db.system.replies.create(reply);
      return { saved: true };
    });
  },
);

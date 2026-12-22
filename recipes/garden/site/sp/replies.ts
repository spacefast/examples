import { f, mutation, query, table } from "spacepress";
import { HttpError } from "spacepress/server";

// Editors read replies at /inbox. Visitors can only add one through saveReply.
export const replies = table(
  {
    name: f.text().max(120),
    email: f.email().max(191),
    street: f.text().max(160),
    size: f.text().max(60),
    note: f.text({ multiline: true }).max(2000),
    bed: f.integer().optional(),
    createdAt: f.timestamp().defaultNow(),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
);

// public/beds.js holds the plan as printed. A row here records what changed since.
export const beds = table(
  {
    number: f.integer().unique(),
    state: f.text().max(10),
    asked: f.boolean().default(false),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
);

// The plan reads this. It never says who asked for a bed.
export const bedChanges = query({ access: "anyone", agents: false }, async (ctx) => {
  const rows = await ctx.db.system.beds.list({
    columns: { number: true, state: true, asked: true },
    orderBy: { number: "asc" },
    limit: 48,
  });
  return rows.map((row) => ({ number: row.number, state: row.state, asked: row.asked }));
});

export const saveReply = mutation(
  { access: "anyone", rateLimit: "10/min", agents: false },
  async (
    ctx,
    input: { name: string; email: string; street: string; size: string; note: string; bed?: number; submissionId: string },
  ) => {
    const reply = {
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      street: input.street.trim(),
      size: input.size.trim(),
      note: input.note.trim(),
    };
    const { bed } = input;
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
    if (bed !== undefined && (!Number.isInteger(bed) || bed < 1 || bed > 48)) {
      throw new HttpError(422, "invalid_input", "Choose a bed from 1 to 48.", "/bed");
    }
    if (!/^[0-9a-f-]{36}$/.test(input.submissionId)) {
      throw new HttpError(422, "invalid_input", "Reload the page and join the plot waitlist again.");
    }
    // A retry of the same submission returns the first result instead of a second row.
    return await ctx.once(`reply:${input.submissionId}`, async () => {
      if (bed !== undefined) {
        const change = await ctx.db.system.beds.get({ number: bed });
        if (change?.state === "taken") {
          throw new HttpError(422, "bed_taken", `Bed ${bed} is taken now. Choose another open bed.`, "/bed");
        }
        if (!change) await ctx.db.system.beds.create({ number: bed, state: "", asked: true });
        else if (!change.asked) await ctx.db.system.beds.update(change.id, { asked: true });
      }
      await ctx.db.system.replies.create(bed === undefined ? reply : { ...reply, bed });
      return { saved: true };
    });
  },
);

export const setBed = mutation(
  { access: "editor", agents: false },
  async (ctx, input: { number: number; state: string }) => {
    if (!Number.isInteger(input.number) || input.number < 1 || input.number > 48) {
      throw new HttpError(422, "invalid_input", "Enter a bed from 1 to 48.", "/number");
    }
    if (!["taken", "open", "seasonal"].includes(input.state)) {
      throw new HttpError(422, "invalid_input", "Choose taken, open or seasonal.", "/state");
    }
    const change = await ctx.db.system.beds.get({ number: input.number });
    if (change) await ctx.db.system.beds.update(change.id, { state: input.state, asked: false });
    else await ctx.db.system.beds.create({ number: input.number, state: input.state, asked: false });
    return { number: input.number, state: input.state };
  },
);

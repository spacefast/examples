import { f, mutation, table } from "spacepress";
import { HttpError } from "spacepress/server";

export const lunch = "Sunday, 17 January 2027 at Market Hall";

export const shifts = [
  {
    id: "veg",
    time: "10:00–11:30",
    title: "Vegetable prep",
    note: "Wash and chop the market haul.",
  },
  {
    id: "tables",
    time: "11:00–12:00",
    title: "Set the room",
    note: "Lay the tables and fill water jugs.",
  },
  {
    id: "door",
    time: "11:45–13:00",
    title: "Welcome desk",
    note: "Greet neighbors and help them find a seat.",
  },
  {
    id: "ladle",
    time: "12:00–13:30",
    title: "Soup station",
    note: "Serve the tomato soup and keep bowls stocked.",
  },
  {
    id: "bread",
    time: "12:00–13:30",
    title: "Bread basket",
    note: "Slice the loaves and offer seconds.",
  },
  {
    id: "wash",
    time: "13:30–14:30",
    title: "Wash up",
    note: "Run the dishwasher and put the kitchen to bed.",
  },
];

export const signups = table(
  {
    slot: f.text().max(40).unique(),
    nickname: f.text().max(40),
    checkedIn: f.boolean().default(false),
  },
  { access: { read: "editor", create: false, update: false, delete: false } },
);

export const join = mutation(
  { access: "anyone", rateLimit: "8/min" },
  async (ctx, input: { slot: string; nickname: string; submissionId?: string }) => {
    const shift = shifts.find((item) => item.id === input.slot);
    if (!shift) throw new HttpError(422, "invalid_shift", "Pick a shift from the list.", "/slot");
    const nickname = input.nickname.trim();
    if (!nickname || nickname.length > 40) {
      throw new HttpError(422, "invalid_name", "Use a name of 1 to 40 characters.", "/nickname");
    }

    // Older clients send only a name and a slot. The form reuses its ID on a retry.
    const id = input.submissionId ?? crypto.randomUUID();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)) {
      throw new HttpError(422, "invalid_input", "Reload the roster and try again.", "/submissionId");
    }
    return await ctx.once(`join:${id}`, async () => {
      // The unique slot also covers simultaneous signups from different forms.
      const taken = await ctx.db.system.signups.get({ slot: shift.id });
      if (taken)
        throw new HttpError(409, "shift_full", "That shift just filled. Pick another.", "/slot");
      await ctx.db.system.signups.create({ slot: shift.id, nickname });
      return { title: shift.title, time: shift.time };
    });
  },
);

export const checkIn = mutation(
  { access: "editor" },
  async ({ db }, input: { slot: string }) => {
    const shift = shifts.find((item) => item.id === input.slot);
    if (!shift) throw new HttpError(422, "invalid_shift", "Pick a shift from the list.", "/slot");
    const signup = await db.signups.get({ slot: shift.id });
    if (!signup) throw new HttpError(409, "shift_open", "Nobody has claimed that shift.", "/slot");
    if (!signup.checkedIn) await db.system.signups.update(signup.id, { checkedIn: true });
    return { title: shift.title };
  },
);

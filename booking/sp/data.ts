import { f, mutation, query, table, type MutationCtx, type User } from "spacepress";
import { HttpError } from "spacepress/server";

// All times are whole hours since the Unix epoch. Reykjavík uses UTC all year.
// One room, one slot per hour. Even the receptionist writes through actions.
const bookingDetail = {
  read: ({ user, data }) => !!user && (user.role === "editor" || user.role === "admin" || data.owner === user.id),
  create: "editor",
  update: "authenticated",
};

export const slots = table(
  {
    hour: f.integer().unique(),
    revision: f.integer(),
    state: f.select(["open", "booked", "closed"]),
    owner: f.integer().default(0),
    client: f.text().max(100).default("").access(bookingDetail),
    email: f.text().max(191).default("").access(bookingDetail),
    session: f.text().max(32).default("").access(bookingDetail),
    notes: f.text({ multiline: true }).max(500).default("").access(bookingDetail),
  },
  {
    agents: false,
    ui: { hidden: true },
    api: { list: false, get: false, create: false, update: false, delete: false },
    access: {
      read: "anyone",
      create: "editor",
      // Match the incoming transition against the current row in the same write.
      update: ({ user, data }) => {
        if (!user || !data) return false;
        if (user.role === "editor" || user.role === "admin") return true;
        if (data.state === "booked" && data.owner === user.id) return { state: "open" };
        if (data.state === "open" && data.owner === 0) return { state: "booked", owner: user.id };
        return false;
      },
      delete: false,
    },
  },
);

// Each transition and its slot update commit in the same mutation. Two writers
// reading the same revision will contend for the same key. Only one can commit.
export const scheduleHistory = table(
  {
    hour: f.integer(),
    revision: f.integer(),
    actor: f.integer(),
    change: f.select(["open", "booked", "closed", "cancelled"]),
    recordedAt: f.timestamp().defaultNow(),
  },
  {
    agents: false,
    api: { list: true, get: false, create: false, update: false, delete: false },
    access: {
      read: "editor",
      create: ({ user, data }) => !!user && data?.actor === user.id,
      update: false,
      delete: false,
    },
  },
).index(["hour", "revision"], { unique: true });

function staff(user: User | null) {
  return user && (user.role === "admin" || user.role === "editor");
}

function currentHour() {
  return Math.floor(Date.now() / 3600000);
}

function checkHour(hour: number) {
  if (!Number.isInteger(hour) || hour % 24 < 9 || hour % 24 > 16 || hour > 1000000) {
    throw new HttpError(422, "invalid_hour", "Choose an hour from 09:00 to 16:00.", "/hour");
  }
  if (hour <= currentHour()) throw new HttpError(409, "past", "This session has already started.");
}

function changed(): never {
  throw new HttpError(409, "changed", "The schedule changed. Reload the calendar and try again.");
}

async function record(
  ctx: MutationCtx, hour: number, revision: number, change: "open" | "booked" | "closed" | "cancelled",
) {
  const actor = ctx.user;
  if (!actor) throw new HttpError(401, "sign_in", "Sign in to continue.");
  await ctx.db.scheduleHistory.create({ hour, revision, actor: actor.id, change });
}

// Anonymous visitors see availability. Only the owner and staff see the booking.
export const calendar = query(
  { access: "anyone", agents: false },
  async ({ db, user }, { first }: { first: number }) => {
    if (!Number.isInteger(first) || first % 24 !== 0 || first < 0 || first > 1000000) {
      throw new HttpError(422, "invalid_week", "Choose a calendar date.", "/first");
    }
    const rows = await db.slots.list({
      where: { hour: { gte: first, lt: first + 168 } },
      orderBy: { hour: "asc" },
      limit: 56,
    });
    const empty = staff(user) && (await db.slots.count()) === 0;
    return {
      empty,
      slots: rows.map((row) => {
        const mine = user && row.owner === user.id;
        const show = staff(user) || mine;
        return {
          hour: row.hour,
          revision: row.revision,
          state: row.state,
          client: show ? row.client : "",
          email: show ? row.email : "",
          session: show ? row.session : "",
          notes: show ? row.notes : "",
        };
      }),
    };
  },
);

export const mySessions = query(
  { access: "authenticated", agents: false },
  async ({ db, user }, { after }: { after: number }) => {
    if (!user) throw new HttpError(401, "sign_in", "Sign in to view your sessions.");
    if (!Number.isInteger(after) || after < 0 || after > 1000000) {
      throw new HttpError(422, "invalid_hour", "Choose a valid starting hour.", "/after");
    }
    // Hours are unique. A cancellation on a previous page cannot shift the next one.
    const now = currentHour();
    const rows = await db.slots.list({
      where: { owner: user.id, state: "booked", hour: { gt: after > now ? after : now } },
      orderBy: { hour: "asc" },
      limit: 6,
    });
    return {
      rows: rows.slice(0, 5).map((row) => ({ hour: row.hour, session: row.session })),
      more: rows.length > 5,
    };
  },
);

export const setHours = mutation(
  { access: "editor", agents: false },
  async (ctx, { hour, length, open }: { hour: number; length: number; open: boolean }) => {
    checkHour(hour);
    if (!Number.isInteger(length) || length < 1 || hour % 24 + length > 17) {
      throw new HttpError(422, "invalid_length", "Choose an end time by 17:00.", "/length");
    }
    for (let at = hour; at < hour + length; at++) {
      const row = await ctx.db.slots.get({ hour: at });
      if (row && row.state === "booked") {
        throw new HttpError(409, "occupied", "This range includes a booking. Choose different hours.");
      }
      const state = open ? "open" : "closed";
      if (row) {
        if (row.state === state) continue;
        const revision = row.revision + 1;
        await record(ctx, at, revision, state);
        await ctx.db.slots.update(row.id, { state, revision });
      } else if (open) {
        await ctx.db.slots.create({ hour: at, state, revision: 1 });
        await record(ctx, at, 1, state);
      }
    }
    return { hour };
  },
);

export const reserve = mutation(
  { access: "authenticated", agents: false, rateLimit: "20/min" },
  async (ctx, input: { hour: number; revision: number; client: string; email: string; session: string; notes: string }) => {
    const owner = ctx.user;
    if (!owner) throw new HttpError(401, "sign_in", "Sign in to book a session.");
    const { hour, revision, session } = input;
    checkHour(hour);
    const client = input.client.trim();
    const email = input.email.trim();
    const notes = input.notes.trim();
    if (!client || client.length > 100) throw new HttpError(422, "invalid_name", "Enter a name of up to 100 characters.", "/client");
    if (email.length > 191 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new HttpError(422, "invalid_email", "Enter a valid email address.", "/email");
    }
    if (notes.length > 500) throw new HttpError(422, "invalid_notes", "Keep notes under 500 characters.", "/notes");
    if (!["Portrait", "Headshots", "Family", "Product"].includes(session)) {
      throw new HttpError(422, "invalid_session", "Choose a session type.", "/session");
    }
    const row = await ctx.db.slots.get({ hour });
    if (!row || row.state !== "open" || row.revision !== revision) changed();
    await record(ctx, hour, revision + 1, "booked");
    await ctx.db.slots.update(row.id, {
      revision: revision + 1, state: "booked", owner: owner.id, client, email, session, notes,
    });
    return { hour };
  },
);

export const cancelSession = mutation(
  { access: "authenticated", agents: false },
  async (ctx, { hour, revision }: { hour: number; revision: number }) => {
    checkHour(hour);
    const row = await ctx.db.slots.get({ hour });
    if (!row || row.state !== "booked" || row.revision !== revision) changed();
    const actor = ctx.user;
    if (!actor || (actor.id !== row.owner && !staff(actor))) {
      throw new HttpError(403, "not_yours", "You can only cancel your own bookings.");
    }
    await record(ctx, hour, revision + 1, "cancelled");
    await ctx.db.slots.update(row.id, {
      revision: revision + 1, state: "open", owner: 0, client: "", email: "", session: "", notes: "",
    });
    return { hour };
  },
);

// A deliberate first-run action. Sample sessions have no customer account.
export const sampleWeek = mutation({ access: "editor", agents: false }, async (ctx) => {
  if ((await ctx.db.slots.count()) !== 0) {
    throw new HttpError(409, "in_use", "Only an empty calendar can load the sample week.");
  }
  const first = (Math.floor(currentHour() / 24) + 1) * 24;
  const clients = ["Inga Jóns", "Sofia Cole", "Emil Berg", "Lena Hart", "Theo Park", "Eva May", "Ari Fox", "Edda Lind", "Óli Jónsson", "Nia Chen", "Alma Holt", "Kai Wu", "Klara West", "Noah Rowe", "Mika Dahl", "Yuri Kim"];
  const services = ["Portrait", "Family", "Headshots", "Product", "Portrait", "Headshots", "Family"];
  const reserved = [9, 11, 14, 34, 39, 57, 60, 63, 83, 86, 107, 108, 112, 130, 134, 159];
  let index = 0;
  for (let day = 0; day < 7; day++) {
    for (let hour = 9; hour <= 16; hour++) {
      const offset = day * 24 + hour;
      const at = first + offset;
      if (reserved.includes(offset)) {
        await ctx.db.slots.create({
          hour: at, revision: 1, state: "booked", client: clients[index],
          email: `session${index + 1}@example.com`, session: services[index % 7],
          notes: "Sample booking",
        });
        await record(ctx, at, 1, "booked");
        index++;
      } else if (hour !== 12 && hour !== 16 && (day < 5 || hour < 13)) {
        await ctx.db.slots.create({ hour: at, revision: 1, state: "open" });
        await record(ctx, at, 1, "open");
      }
    }
  }
  return { first };
});

import { f, mutation, query, table } from "spacepress";
import { HttpError } from "spacepress/server";

// One Space is one support team. Customers can only read tickets they opened.
export const tickets = table({
  customerId: f.integer(),
  customer: f.text().max(250),
  subject: f.text().max(140),
  preview: f.text().max(200),
  assigneeId: f.integer().default(0),
  assignee: f.text().max(250),
  resolved: f.boolean().default(false),
  updated: f.integer(),
}, {
  agents: false,
  access: {
    read: ({ user }) => {
      if (!user) return false;
      if (user.role === "editor" || user.role === "admin") return true;
      return { customerId: user.id };
    },
    create: false, update: false, delete: false,
  },
}).index(["customerId", "updated"]);

// Every read first checks the parent ticket and filters staff notes on the server.
export const messages = table({
  ticketId: f.integer(),
  author: f.text().max(250),
  kind: f.select(["request", "reply", "note", "status"]),
  body: f.text({ multiline: true }).max(4000),
  sent: f.integer(),
}, {
  agents: false,
  access: { read: false, create: false, update: false, delete: false },
}).index(["ticketId", "id"]);

function messageText(body: string) {
  const clean = body.trim();
  if (!clean || clean.length > 4000) {
    throw new HttpError(422, "invalid_body", "Write a message up to 4,000 characters.", "/body");
  }
  return clean;
}

function requestKey(id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) {
    throw new HttpError(422, "invalid_request", "Reload the page and try again.", "/requestId");
  }
  return id;
}

function offset(page: number) {
  if (!Number.isInteger(page) || page < 0 || page > 10000) {
    throw new HttpError(422, "invalid_page", "Choose a valid page.", "/page");
  }
  return page * 40;
}

export const supportInbox = query(
  { access: "authenticated", agents: false },
  async ({ db, user }, input: { filter: "all" | "mine" | "open" | "resolved" | "unassigned"; page: number; search: string }) => {
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    const where: { resolved?: boolean; assigneeId?: number } = input.filter === "resolved" ? { resolved: true }
      : input.filter === "open" ? { resolved: false }
      : input.filter === "mine" ? { assigneeId: user.id, resolved: false }
      : input.filter === "unassigned" ? { assigneeId: 0, resolved: false } : {};
    const rows = await db.tickets.list({
      where, search: input.search.trim().slice(0, 140),
      orderBy: { updated: "desc", id: "desc" }, limit: 41, offset: offset(input.page),
    });
    return { rows: rows.slice(0, 40), more: rows.length > 40 };
  },
);

export const conversation = query(
  { access: "authenticated", agents: false },
  async ({ db, user }, input: { ticketId: number; page: number }) => {
    const ticket = await db.tickets.get(input.ticketId);
    if (!ticket || !user) throw new HttpError(404, "not_found", "Request unavailable.");
    const staff = user.role === "editor" || user.role === "admin";
    const where: { ticketId: number; kind?: { ne: "note" } } = staff
      ? { ticketId: ticket.id } : { ticketId: ticket.id, kind: { ne: "note" } };
    const rows = await db.system.messages.list({
      where,
      orderBy: { id: "desc" }, limit: 41, offset: offset(input.page),
    });
    return { ticket, rows: rows.slice(0, 40), more: rows.length > 40 };
  },
);

export const openTicket = mutation(
  { access: "authenticated", agents: false, rateLimit: "10/min" },
  async ({ db, user, once }, input: { subject: string; body: string; requestId: string }) => {
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    const subject = input.subject.trim();
    if (!subject || subject.length > 140) {
      throw new HttpError(422, "invalid_subject", "Use a subject up to 140 characters.", "/subject");
    }
    const body = messageText(input.body);
    const customer = user.name || "Customer";
    return await once(`open:${user.id}:${requestKey(input.requestId)}`, async () => {
      const now = Math.floor(Date.now() / 1000);
      const ticket = await db.system.tickets.create({
        customerId: user.id, customer, subject, preview: body.slice(0, 200), assignee: "", updated: now,
      });
      await db.system.messages.create({ ticketId: ticket.id, author: customer, kind: "request", body, sent: now });
      return { id: ticket.id };
    });
  },
);

export const addMessage = mutation(
  { access: "authenticated", agents: false, rateLimit: "30/min" },
  async ({ db, user, once }, input: { ticketId: number; body: string; internal: boolean; requestId: string }) => {
    const ticket = await db.tickets.get(input.ticketId);
    if (!ticket || !user) throw new HttpError(404, "not_found", "Request unavailable.");
    const staff = user.role === "editor" || user.role === "admin";
    if (input.internal && !staff) throw new HttpError(403, "staff_only", "Only staff can add a note.");
    const body = messageText(input.body);
    return await once(`message:${user.id}:${ticket.id}:${requestKey(input.requestId)}`, async () => {
      const now = Math.floor(Date.now() / 1000);
      const message = await db.system.messages.create({
        ticketId: ticket.id, author: user.name || (staff ? "Support" : "Customer"),
        kind: input.internal ? "note" : staff ? "reply" : "request", body, sent: now,
      });
      // A new public reply reopens a resolved request. Internal notes never affect the customer preview.
      if (!input.internal) {
        await db.system.tickets.update(ticket.id, { preview: body.slice(0, 200), resolved: false, updated: now });
      }
      return { id: message.id };
    });
  },
);

export const updateTicket = mutation(
  { access: "editor", agents: false },
  async ({ db, user }, input: { ticketId: number; action: "claim" | "release" | "resolve" | "reopen" }) => {
    const ticket = await db.tickets.get(input.ticketId);
    if (!ticket || !user) throw new HttpError(404, "not_found", "Request unavailable.");
    const now = Math.floor(Date.now() / 1000);
    const name = user.name || "Support";
    if (input.action === "claim" || input.action === "release") {
      const claim = input.action === "claim";
      await db.system.tickets.update(ticket.id, {
        assigneeId: claim ? user.id : 0, assignee: claim ? name : "",
      });
    } else {
      const resolved = input.action === "resolve";
      if (ticket.resolved !== resolved) {
        await db.system.tickets.update(ticket.id, { resolved, updated: now });
        await db.system.messages.create({
          ticketId: ticket.id, author: name, kind: "status",
          body: resolved ? "resolved this request" : "reopened this request", sent: now,
        });
      }
    }
    return { id: ticket.id };
  },
);

export const loadExamples = mutation(
  { access: "editor", agents: false },
  async ({ db, once }) => {
    return await once("tandem-sample-inbox", async () => {
      const now = Math.floor(Date.now() / 1000);
      const samples = [
        { name: "Rae Chen", title: "Where can I recycle my tubes?", text: "Thanks for taking them at the service desk. I’ll bring mine on Friday.", age: 2780, done: true },
        { name: "Noah Banks", title: "Mudguards for a gravel bike", text: "Do the alloy guards clear a 45 mm tyre? I’m setting up my bike for a wet commute.", age: 1510, done: false },
        { name: "Inez Gale", title: "Change my fitting appointment", text: "Can I move my fitting from Monday to Thursday? Any time before noon works.", age: 1260, done: false },
        { name: "Eli Rivers", title: "Receipt for a wheel build", text: "The receipt is in my account now. Thank you for finding it so quickly.", age: 460, done: true },
        { name: "Billie Wong", title: "First service after collection", text: "I’ve ridden about 200 km since picking up the bike. Is it time for the free tune-up?", age: 168, done: false },
        { name: "Tom Keller", title: "Spare key for the café lock", text: "I still have the number card. Can you order a spare key with just that?", age: 74, done: false },
        { name: "Zoe Price", title: "Touring racks back in stock", text: "Do you have a date for the next delivery? I’m leaving on a trip next week.", age: 39, done: false },
        { name: "Mira Ortiz", title: "Picking up my bike on Saturday", text: "Perfect, I’ll be there at ten. Can I pick up a spare inner tube at the same time?", age: 8, done: false },
      ];
      for (const sample of samples) {
        const sent = now - sample.age * 60;
        const ticket = await db.system.tickets.create({
          customerId: 0, customer: sample.name, subject: sample.title, preview: sample.text,
          assignee: "", updated: sent, resolved: sample.done,
        });
        if (sample.name === "Mira Ortiz") {
          await db.system.messages.create({
            ticketId: ticket.id, author: sample.name, kind: "request", sent: sent - 1800,
            body: "Hi team, I dropped off my road bike for a new chain on Tuesday. Would it be ready to collect this Saturday morning? I’m hoping to ride on Sunday.",
          });
          await db.system.messages.create({
            ticketId: ticket.id, author: "Hana Lee", kind: "reply", sent: sent - 900,
            body: "Hi Mira, you’re all set. We replaced the chain and adjusted the rear gears. We open at 9 on Saturday, so stop by any time before 5.",
          });
        }
        await db.system.messages.create({
          ticketId: ticket.id, author: sample.name, kind: "request", body: sample.text, sent,
        });
      }
      return { count: samples.length };
    });
  },
);

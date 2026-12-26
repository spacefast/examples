import { f, mutation, table } from "spacepress";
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
  api: { create: false, update: false, delete: false },
  access: {
    read: ({ user }) => {
      if (!user) return false;
      if (user.role === "editor" || user.role === "admin") return true;
      return { customerId: user.id };
    },
    create: ({ user, data }) => {
      if (!user) return false;
      return user.role === "editor" || user.role === "admin" || data?.customerId === user.id;
    },
    // Customers can update the public preview and reopen their own ticket by replying.
    update: ({ user, data }) => {
      if (!data || !user) return false;
      if (user.role === "admin" || user.role === "editor") return true;
      if (data.resolved !== false || !data.preview || !data.updated) return false;
      return { customerId: user.id };
    },
    delete: false,
  },
}).index(["customerId", "updated"]);

// SpacePress applies the parent ticket's ownership and the note filter to every read.
export const messages = table({
  ticketId: f.ref(tickets),
  author: f.text().max(250),
  kind: f.select(["request", "reply", "note", "status"]),
  body: f.text({ multiline: true }).max(4000),
  sent: f.integer(),
}, {
  agents: false,
  api: { create: false, update: false, delete: false },
  access: {
    read: ({ user }) => {
      if (!user) return false;
      if (user.role === "admin" || user.role === "editor") return true;
      return { ticketId: { customerId: user.id }, kind: { ne: "note" } };
    },
    create: ({ user, data }) => {
      if (!user) return false;
      return user.role === "editor" || user.role === "admin" || data?.kind === "request";
    },
    update: false, delete: false,
  },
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
      const ticket = await db.tickets.create({
        customerId: user.id, customer, subject, preview: body.slice(0, 200), assignee: "", updated: now,
      });
      await db.messages.create({ ticketId: ticket.id, author: customer, kind: "request", body, sent: now });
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
      const message = await db.messages.create({
        ticketId: ticket.id, author: user.name || (staff ? "Support" : "Customer"),
        kind: input.internal ? "note" : staff ? "reply" : "request", body, sent: now,
      });
      // A new public reply reopens a resolved request. Internal notes never affect the customer preview.
      if (!input.internal) {
        await db.tickets.update(ticket.id, { preview: body.slice(0, 200), resolved: false, updated: now });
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
      await db.tickets.update(ticket.id, {
        assigneeId: claim ? user.id : 0, assignee: claim ? name : "",
      });
    } else {
      const resolved = input.action === "resolve";
      if (ticket.resolved !== resolved) {
        await db.tickets.update(ticket.id, { resolved, updated: now });
        await db.messages.create({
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
        const ticket = await db.tickets.create({
          customerId: 0, customer: sample.name, subject: sample.title, preview: sample.text,
          assignee: "", updated: sent, resolved: sample.done,
        });
        if (sample.name === "Mira Ortiz") {
          await db.messages.create({
            ticketId: ticket.id, author: sample.name, kind: "request", sent: sent - 1800,
            body: "Hi team, I dropped off my road bike for a new chain on Tuesday. Would it be ready to collect this Saturday morning? I’m hoping to ride on Sunday.",
          });
          await db.messages.create({
            ticketId: ticket.id, author: "Hana Lee", kind: "reply", sent: sent - 900,
            body: "Hi Mira, you’re all set. We replaced the chain and adjusted the rear gears. We open at 9 on Saturday, so stop by any time before 5.",
          });
        }
        await db.messages.create({
          ticketId: ticket.id, author: sample.name, kind: "request", body: sample.text, sent,
        });
      }
      return { count: samples.length };
    });
  },
);

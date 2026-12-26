import { f, mutation, query, table } from "spacepress";
import { HttpError } from "spacepress/server";

// One Space is one studio. All writes go through the editor actions below.
const privateRows = {
  agents: false,
  access: { read: "editor", create: false, update: false, delete: false },
};
const editor = { access: "editor", agents: false };
const contact = {
  name: f.text().min(1).max(100),
  email: f.email().max(191),
  address: f.text({ multiline: true }).max(300),
};

export const clients = table(contact, privateRows);

const item = {
  description: f.text().min(1).max(140),
  quantity: f.integer().min(1).max(10000),
  rate: f.integer().min(1).max(99999999),
};

// Snapshot both parties so a later address change never rewrites an invoice.
export const invoices = table(
  {
    number: f.text().max(32).unique(),
    clientId: f.integer(),
    customer: f.group(contact),
    sender: f.group(contact),
    issued: f.date(),
    due: f.date(),
    items: f.repeater(item).min(1).max(30),
    terms: f.text({ multiline: true }).max(600),
    total: f.integer(),
    paid: f.integer().default(0),
    draft: f.boolean(),
    archived: f.boolean().default(false),
    revision: f.integer().default(1),
  },
  privateRows,
);

// Two editors working from the same balance compete for the same key. The
// losing transaction rolls back without committing a second payment.
export const entries = table(
  {
    invoiceId: f.integer(),
    revision: f.integer(),
    event: f.text().max(32),
    date: f.date(),
    cents: f.integer().default(0),
    reference: f.text().max(120).default(""),
    userId: f.integer(),
  },
  privateRows,
).index(["invoiceId", "revision"], { unique: true });

export const ledger = query(
  {
    ...editor,
    input: {
      beforeBill: f.integer().min(0).default(0),
      beforeClient: f.integer().min(0).default(0),
    },
  },
  async ({ db }, { beforeBill, beforeClient }) => {
    const olderBills: { id?: { lt: number } } = beforeBill ? { id: { lt: beforeBill } } : {};
    const olderClients: { id?: { lt: number } } = beforeClient ? { id: { lt: beforeClient } } : {};
    const bills = await db.invoices.list({
      where: olderBills,
      orderBy: { id: "desc" },
      limit: 100,
    });
    const contacts = await db.clients.list({
      where: olderClients,
      orderBy: { id: "desc" },
      limit: 100,
    });
    return { bills, contacts };
  },
);

export const activity = query(
  { ...editor, input: { invoiceId: invoices.id, through: invoices.revision } },
  async ({ db }, { invoiceId, through }) =>
    await db.entries.list({
      where: { invoiceId, revision: { lte: through } },
      orderBy: { revision: "desc" },
      limit: 100,
    }),
);

export const saveClient = mutation(
  { ...editor, input: { id: f.integer().min(0), ...contact } },
  async ({ db }, input) => {
    const name = input.name.trim();
    if (!name) throw new HttpError(422, "missing_name", "Enter a client name.");
    const details = { name, email: input.email.trim(), address: input.address.trim() };
    if (input.id === 0) return await db.system.clients.create(details);
    const client = await db.clients.get(input.id);
    if (!client) throw new HttpError(404, "missing_client", "Choose an existing client.");
    return await db.system.clients.update(client.id, details);
  },
);

function today(offset: number) {
  return new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
}

function checkRevision(actual: number, expected: number) {
  if (actual !== expected) {
    throw new HttpError(409, "stale_invoice", "This invoice changed. Refresh the ledger before continuing.");
  }
}

export const saveInvoice = mutation(
  {
    ...editor,
    input: {
      id: f.integer().min(0),
      revision: f.integer().min(0),
      clientId: clients.id,
      number: f.text().pattern(/^[A-Za-z0-9][A-Za-z0-9-]{0,31}$/),
      sender: invoices.sender,
      items: invoices.items,
      terms: invoices.terms,
      issued: invoices.issued,
      due: invoices.due,
      draft: invoices.draft,
    },
  },
  async ({ db, user }, input) => {
    if (!user) throw new HttpError(401, "signed_out", "Sign in to manage invoices.");
    const client = await db.clients.get(input.clientId);
    if (!client) throw new HttpError(404, "missing_client", "Choose an existing client.");
    if (!input.sender.name.trim()) throw new HttpError(422, "sender", "Enter your business name.");
    if (input.due < input.issued)
      throw new HttpError(422, "dates", "Due date must be on or after the issue date.");
    let total = 0;
    for (const line of input.items) {
      if (!line.description.trim()) throw new HttpError(422, "description", "Describe each line item.");
      total += line.rate * line.quantity;
    }
    if (total < 1 || total > 999999999) {
      throw new HttpError(422, "amount", "Invoice totals must be between $0.01 and $9,999,999.99.");
    }
    const number = input.number.toUpperCase();
    const duplicate = await db.invoices.get({ number });
    if (duplicate && duplicate.id !== input.id) {
      throw new HttpError(409, "duplicate_number", "This invoice number is already in use.");
    }
    const details = {
      number,
      clientId: client.id,
      customer: { name: client.name, email: client.email, address: client.address },
      sender: input.sender,
      issued: input.issued,
      due: input.due,
      items: input.items,
      terms: input.terms,
      total,
      draft: input.draft,
    };
    let invoiceId = input.id;
    let revision = 1;
    if (input.id === 0) {
      const row = await db.system.invoices.create(details);
      invoiceId = row.id;
    } else {
      const current = await db.invoices.get(input.id);
      if (!current || !current.draft || current.archived) {
        throw new HttpError(409, "locked", "Only active drafts can be edited.");
      }
      checkRevision(current.revision, input.revision);
      revision = current.revision + 1;
      await db.system.invoices.update(current.id, { ...details, revision });
    }
    await db.system.entries.create({
      invoiceId,
      revision,
      date: today(0),
      userId: user.id,
      event: input.draft ? "Draft saved" : "Invoice issued",
    });
    return { id: invoiceId };
  },
);

export const recordPayment = mutation(
  {
    ...editor,
    input: {
      id: invoices.id,
      revision: invoices.revision,
      cents: f.integer().min(1).max(999999999),
      date: f.date(),
      reference: entries.reference,
    },
  },
  async ({ db, user }, input) => {
    if (!user) throw new HttpError(401, "signed_out", "Sign in to manage invoices.");
    const bill = await db.invoices.get(input.id);
    if (!bill || bill.draft || bill.archived)
      throw new HttpError(409, "locked", "Choose an active issued invoice.");
    checkRevision(bill.revision, input.revision);
    if (input.cents > bill.total - bill.paid) {
      throw new HttpError(422, "overpayment", "Amount exceeds the balance due.");
    }
    if (input.date < bill.issued || input.date > today(0)) {
      throw new HttpError(422, "dates", "Use a payment date between the issue date and today.");
    }
    const revision = bill.revision + 1;
    await db.system.entries.create({
      invoiceId: bill.id,
      revision,
      event: "Payment recorded",
      userId: user.id,
      date: input.date,
      cents: input.cents,
      reference: input.reference.trim(),
    });
    await db.system.invoices.update(bill.id, { revision, paid: bill.paid + input.cents });
    return { id: bill.id };
  },
);

export const archiveInvoice = mutation(
  { ...editor, input: { id: invoices.id, revision: invoices.revision, archived: invoices.archived } },
  async ({ db, user }, input) => {
    if (!user) throw new HttpError(401, "signed_out", "Sign in to manage invoices.");
    const bill = await db.invoices.get(input.id);
    if (!bill) throw new HttpError(404, "missing", "Invoice not found.");
    checkRevision(bill.revision, input.revision);
    const revision = bill.revision + 1;
    await db.system.entries.create({
      invoiceId: bill.id,
      revision,
      userId: user.id,
      date: today(0),
      event: input.archived ? "Archived" : "Restored",
    });
    await db.system.invoices.update(bill.id, { revision, archived: input.archived });
    return { id: bill.id };
  },
);

export const addSampleLedger = mutation(editor, async (ctx) => {
  return await ctx.once("sample-ledger", async () => {
    if (!ctx.user) throw new HttpError(401, "signed_out", "Sign in to manage invoices.");
    if ((await ctx.db.clients.count()) || (await ctx.db.invoices.count())) {
      throw new HttpError(409, "nonempty", "Sample invoices require an empty ledger.");
    }
    const sender = {
      name: "Fieldwork Studio",
      email: "studio@fieldwork.example",
      address: "223 Oak Street\nPortland, OR 97214",
    };
    const samples = [
      {
        name: "Morrow Books",
        email: "office@morrow.example",
        address: "403 Madison Avenue\nSeattle, WA 98104",
        work: "Cover illustration",
        units: 3,
        rate: 62000,
        age: 53,
        paid: 186000,
      },
      {
        name: "Pine & Co.",
        email: "hello@pine.example",
        address: "14 Broadway\nNew York, NY 10004",
        work: "Brand guidelines",
        units: 1,
        rate: 240000,
        age: 48,
        paid: 0,
      },
      {
        name: "Forma Objects",
        email: "team@forma.example",
        address: "630 NW 11th Avenue\nPortland, OR 97209",
        work: "Product photography",
        units: 12,
        rate: 18500,
        age: 34,
        paid: 222000,
      },
      {
        name: "Good Measure",
        email: "accounts@measure.example",
        address: "72 Clark Street\nChicago, IL 60602",
        work: "Packaging prototypes",
        units: 4,
        rate: 38000,
        age: 26,
        paid: 152000,
      },
      {
        name: "Ferry Coffee",
        email: "roastery@ferry.example",
        address: "96 Jackson Street\nSeattle, WA 98104",
        work: "Seasonal labels",
        units: 5,
        rate: 29500,
        age: 19,
        paid: 0,
      },
      {
        name: "Nomi House",
        email: "studio@nomi.example",
        address: "814 Palm Drive\nOakland, CA 94607",
        work: "Lookbook production",
        units: 1,
        rate: 325000,
        age: 6,
        paid: 0,
      },
      {
        name: "Northline",
        email: "billing@northline.example",
        address: "350 Brannan Street\nSan Francisco, CA 94107",
        work: "Visual identity system",
        units: 1,
        rate: 360000,
        age: 4,
        paid: 200000,
      },
    ];
    let n = 1041;
    for (const sample of samples) {
      const customer = { name: sample.name, email: sample.email, address: sample.address };
      const client = await ctx.db.system.clients.create(customer);
      const items = [{ description: sample.work, quantity: sample.units, rate: sample.rate }];
      if (n === 1047) {
        items.push({ description: "Art direction", quantity: 6, rate: 16500 });
        items.push({ description: "Production files", quantity: 1, rate: 21000 });
      }
      let total = 0;
      for (const line of items) total += line.quantity * line.rate;
      const issued = today(-sample.age);
      const draft = n === 1046;
      const row = await ctx.db.system.invoices.create({
        number: "INV-" + n,
        clientId: client.id,
        customer,
        sender,
        issued,
        due: today(30 - sample.age),
        draft,
        items,
        total,
        paid: sample.paid,
        revision: sample.paid ? 2 : 1,
        terms: "Please include the invoice number with your transfer.",
      });
      await ctx.db.system.entries.create({
        invoiceId: row.id,
        revision: 1,
        date: issued,
        userId: ctx.user.id,
        event: draft ? "Draft saved" : "Invoice issued",
      });
      if (sample.paid) {
        await ctx.db.system.entries.create({
          invoiceId: row.id,
          revision: 2,
          date: today(2 - sample.age),
          userId: ctx.user.id,
          event: "Payment recorded",
          cents: sample.paid,
          reference: "Bank transfer",
        });
      }
      n++;
    }
    return { created: true };
  });
});

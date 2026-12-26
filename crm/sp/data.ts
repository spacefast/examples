import { f, mutation, query, table } from "spacepress";
import { HttpError, parseCsv, type ReadOnlyDb } from "spacepress/server";

// One Space is one sales team. Editors can read and subscribe to the tables.
// Writes must pass through a mutation so changes and their history commit together.
const salesRecords = {
  agents: false,
  api: { create: false, update: false, delete: false },
  access: { read: "editor", create: "editor", update: "editor", delete: false },
};

export const contacts = table(
  {
    name: f.text().max(100),
    company: f.text().max(100),
    email: f.email().max(191).unique(),
    revision: f.integer(),
  },
  salesRecords,
);

export const deals = table(
  {
    contactId: f.ref(contacts),
    title: f.text().max(120),
    cents: f.integer(),
    stage: f.select(["Qualified", "Proposal", "Review", "Won", "Lost"]),
    nextStep: f.text().max(160),
    revision: f.integer(),
  },
  salesRecords,
);

export const activity = table(
  {
    eventKey: f.text().max(191).unique(),
    contactId: f.ref(contacts),
    dealId: f.ref(deals).optional(),
    author: f.text().max(250),
    message: f.text({ multiline: true }).max(2000),
    isNote: f.boolean().default(false),
    at: f.timestamp().defaultNow(),
  },
  { ...salesRecords, access: { ...salesRecords.access, update: false } },
);

export const sales = query({ access: "editor", agents: false }, async ({ db }, { offset }: { offset: number }) => {
  if (!Number.isInteger(offset) || offset < 0) throw new HttpError(422, "invalid_offset", "Invalid page.");
  // Append-only IDs give each list a stable order across pages.
  return {
    contacts: await db.contacts.list({ orderBy: { id: "asc" }, limit: 100, offset }),
    deals: await db.deals.list({ orderBy: { id: "asc" }, limit: 100, offset }),
    activity: await db.activity.list({ orderBy: { id: "asc" }, limit: 100, offset }),
  };
});

function required(value: string, label: string, max: number, prefix: string = "") {
  const clean = value.trim();
  if (!clean || clean.length > max)
    throw new HttpError(422, "invalid_input", `${prefix}Enter ${label} (1–${max} characters).`);
  return clean;
}

function checkRevision(actual: number, expected: number) {
  if (actual !== expected)
    throw new HttpError(409, "stale", "Another editor changed this record. Reload to review the latest version.");
}

function contactFields(fullName: string, business: string, address: string, prefix: string = "") {
  const name = required(fullName, "a name", 100, prefix);
  const company = required(business, "a company", 100, prefix);
  const email = address.trim().toLowerCase();
  if (email.length > 191 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(422, "invalid_email", `${prefix}Enter a valid email address.`, "/email");
  }
  return { name, company, email };
}

async function contactRows(db: ReadOnlyDb, csv: string) {
  if (csv.length > 12000) throw new HttpError(422, "too_long", "Paste up to 12,000 characters.");
  const rows = parseCsv(csv, ",");
  const header = rows[0];
  if (!header || header.length !== 3 || header.join(",") !== "name,company,email") {
    throw new HttpError(422, "invalid_header", "Row 1 must be name,company,email.");
  }
  if (rows.length < 2 || rows.length > 26) {
    throw new HttpError(422, "invalid_batch", "Include 1 to 25 contacts below the header.");
  }
  const people: { name: string; company: string; email: string }[] = [];
  const emails: string[] = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const prefix = `Row ${i + 1}. `;
    if (!row || row.length !== 3) throw new HttpError(422, "invalid_row", `${prefix}Include exactly three columns.`);
    const person = contactFields(row[0] ?? "", row[1] ?? "", row[2] ?? "", prefix);
    if (emails.includes(person.email)) {
      throw new HttpError(422, "duplicate_email", `${prefix}This email appears twice in the CSV.`);
    }
    emails.push(person.email);
    people.push(person);
  }
  const existing = await db.contacts.list({ where: { email: { in: emails } }, limit: 25 });
  for (const contact of existing) {
    const number = emails.indexOf(contact.email) + 2;
    throw new HttpError(409, "duplicate_email", `Row ${number}. This email belongs to another contact.`);
  }
  return people;
}

// Use a POST for the read-only preview too. Contact details stay out of URLs.
export const previewContacts = mutation(
  { access: "editor", agents: false },
  async ({ db }, input: { csv: string }) => {
    return await contactRows(db, input.csv);
  },
);

export const importContacts = mutation(
  { access: "editor", agents: false },
  async ({ db, user, once }, input: { csv: string; requestId: string }) => {
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    if (!/^[0-9a-f-]{36}$/.test(input.requestId)) {
      throw new HttpError(422, "invalid_request", "Preview the contacts again.");
    }
    return await once(`import:${user.id}:${input.requestId}`, async () => {
      // Check again inside the transaction in case another editor added a contact.
      const people = await contactRows(db, input.csv);
      for (const person of people) {
        const contact = await db.contacts.create({ ...person, revision: 1 });
        await db.activity.create({
          eventKey: `contact:${contact.id}:1`,
          contactId: contact.id,
          author: user.name || "Editor",
          message: "Imported contact from CSV",
        });
      }
      return { count: people.length };
    });
  },
);

export const saveContact = mutation(
  { access: "editor", agents: false },
  async ({ db, user }, input: { id: number; revision: number; name: string; company: string; email: string }) => {
    const { name, company, email } = contactFields(input.name, input.company, input.email);
    const match = await db.contacts.get({ email });
    if (match && match.id !== input.id)
      throw new HttpError(409, "duplicate_email", "This email belongs to another contact.");
    if (input.id !== 0) {
      const current = await db.contacts.get(input.id);
      if (!current) throw new HttpError(404, "not_found", "Contact not found.");
      checkRevision(current.revision, input.revision);
    }
    const revision = input.id === 0 ? 1 : input.revision + 1;
    const fields = { name, company, email, revision };
    const contact =
      input.id === 0 ? await db.contacts.create(fields) : await db.contacts.update(input.id, fields);
    // A concurrent edit cannot claim the same event key. The mutation rolls back.
    await db.activity.create({
      eventKey: `contact:${contact.id}:${revision}`,
      contactId: contact.id,
      author: user?.name || "Editor",
      message: input.id === 0 ? "Added contact" : "Updated contact details",
    });
    return { id: contact.id };
  },
);

export const saveDeal = mutation(
  { access: "editor", agents: false },
  async (
    { db, user },
    input: {
      id: number;
      revision: number;
      contactId: number;
      title: string;
      cents: number;
      stage: "Qualified" | "Proposal" | "Review" | "Won" | "Lost";
      nextStep: string;
    },
  ) => {
    const title = required(input.title, "a deal name", 120);
    const nextStep = input.nextStep.trim();
    if (nextStep.length > 160) throw new HttpError(422, "too_long", "Keep the next step under 161 characters.");
    if (!Number.isInteger(input.cents) || input.cents < 0 || input.cents > 999999999) {
      throw new HttpError(422, "invalid_amount", "Enter a value between $0 and $9,999,999.99.");
    }
    const contact = await db.contacts.get(input.contactId);
    if (!contact) throw new HttpError(422, "invalid_contact", "Choose an existing contact.");
    let message = `Created in ${input.stage}`;
    if (input.id !== 0) {
      const current = await db.deals.get(input.id);
      if (!current) throw new HttpError(404, "not_found", "Deal not found.");
      checkRevision(current.revision, input.revision);
      message =
        current.stage === input.stage ? "Updated deal details" : `Moved from ${current.stage} to ${input.stage}`;
    }
    const revision = input.id === 0 ? 1 : input.revision + 1;
    const fields = { contactId: contact.id, title, cents: input.cents, stage: input.stage, nextStep, revision };
    const deal =
      input.id === 0 ? await db.deals.create(fields) : await db.deals.update(input.id, fields);
    await db.activity.create({
      eventKey: `deal:${deal.id}:${revision}`,
      contactId: contact.id,
      dealId: deal.id,
      author: user?.name || "Editor",
      message,
    });
    return { id: deal.id };
  },
);

export const addNote = mutation(
  { access: "editor", agents: false },
  async ({ db, user }, input: { dealId: number; body: string; requestId: string }) => {
    const message = required(input.body, "a note", 2000);
    if (!/^[0-9a-f-]{36}$/.test(input.requestId))
      throw new HttpError(422, "invalid_request", "Reload the deal and retry.");
    const deal = await db.deals.get(input.dealId);
    if (!deal) throw new HttpError(404, "not_found", "Deal not found.");
    const eventKey = `note:${deal.id}:${input.requestId}`;
    const saved = await db.activity.get({ eventKey });
    if (saved) return { id: saved.id };
    const note = await db.activity.create({
      eventKey,
      contactId: deal.contactId,
      dealId: deal.id,
      author: user?.name || "Editor",
      message,
      isNote: true,
    });
    return { id: note.id };
  },
);

export const loadSample = mutation({ access: "editor", agents: false }, async ({ db, user }) => {
  if ((await db.contacts.count()) > 0)
    throw new HttpError(409, "not_empty", "Sample data needs an empty directory.");
  const rows: {
    name: string;
    company: string;
    title: string;
    stage: "Qualified" | "Proposal" | "Review" | "Won";
    dollars: number;
    nextStep: string;
  }[] = [
    {
      name: "Faye Lam",
      company: "Roundhouse",
      title: "Studio signage",
      stage: "Qualified",
      dollars: 8200,
      nextStep: "Ask about the west entrance",
    },
    {
      name: "Eli Jordan",
      company: "Beacon Hotel",
      title: "Opening campaign",
      stage: "Proposal",
      dollars: 24000,
      nextStep: "Send production estimate",
    },
    {
      name: "Ava Brooks",
      company: "Canopy",
      title: "Annual report",
      stage: "Review",
      dollars: 14500,
      nextStep: "Check print quantity",
    },
    {
      name: "Theo Cruz",
      company: "Offcut",
      title: "Label system",
      stage: "Won",
      dollars: 7600,
      nextStep: "Kickoff with production",
    },
    {
      name: "Ari Reid",
      company: "Foundry",
      title: "Brand refresh",
      stage: "Qualified",
      dollars: 16500,
      nextStep: "Book a discovery call",
    },
    {
      name: "June Ortiz",
      company: "Sunroom",
      title: "Packaging suite",
      stage: "Proposal",
      dollars: 18500,
      nextStep: "Confirm carton dimensions",
    },
    {
      name: "Kit Walsh",
      company: "Current",
      title: "Member portal",
      stage: "Review",
      dollars: 32000,
      nextStep: "Review scope with Kit",
    },
    {
      name: "Nora Park",
      company: "Lattice",
      title: "Editorial direction",
      stage: "Won",
      dollars: 12800,
      nextStep: "Schedule the first shoot",
    },
    {
      name: "Noel Sharma",
      company: "Fieldwork",
      title: "Exhibition graphics",
      stage: "Qualified",
      dollars: 9700,
      nextStep: "Request the venue plan",
    },
    {
      name: "Eden Stone",
      company: "Forma",
      title: "Type specimen",
      stage: "Proposal",
      dollars: 6500,
      nextStep: "Share print options",
    },
    {
      name: "Rey Chen",
      company: "Waypoint",
      title: "Booking experience",
      stage: "Review",
      dollars: 26500,
      nextStep: "Follow up with procurement",
    },
  ];
  for (const row of rows) {
    const contact = await db.contacts.create({
      name: row.name,
      company: row.company,
      email: `${row.company.toLowerCase().replaceAll(" ", "")}@example.org`,
      revision: 1,
    });
    const deal = await db.deals.create({
      contactId: contact.id,
      title: row.title,
      stage: row.stage,
      cents: row.dollars * 100,
      nextStep: row.nextStep,
      revision: 1,
    });
    await db.activity.create({
      eventKey: `deal:${deal.id}:1`,
      contactId: contact.id,
      dealId: deal.id,
      author: user?.name || "Editor",
      message: `Added sample deal in ${row.stage}`,
    });
  }
  return { count: rows.length };
});

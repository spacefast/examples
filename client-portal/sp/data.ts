import { f, files, mutation, query, table } from "spacepress";
import { HttpError } from "spacepress/server";

// Only the uploader can request a link directly. A client gets a short-lived
// link through readProof, which checks the room before signing anything.
export const proofs = files({
  accept: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  maxBytes: 8 * 1024 * 1024,
  access: { create: "editor", read: "owner", delete: false },
});

export const clients = table(
  { account: f.integer().unique(), label: f.text().max(120) },
  { agents: false, access: { read: false, create: false, update: false, delete: false } },
);

export const rooms = table(
  {
    title: f.text().max(90),
    account: f.integer(),
    client: f.text().max(120),
    archived: f.boolean().default(false),
  },
  { agents: false, access: { read: false, create: false, update: false, delete: false } },
).index(["account", "archived"]);

export const deliveries = table(
  {
    room: f.integer(),
    title: f.text().max(90),
    asset: f.file(proofs),
    outcome: f.select(["pending", "approved", "changes"]).default("pending"),
  },
  { agents: false, access: { read: false, create: false, update: false, delete: false } },
).index(["room"]);

export const feedback = table(
  {
    delivery: f.integer(),
    entryKey: f.text().max(125).unique(),
    account: f.integer(),
    sender: f.text().max(120),
    message: f.text({ multiline: true }).max(2000),
    kind: f.select(["comment", "approved", "changes"]),
  },
  { agents: false, access: { read: false, create: false, update: false, delete: false } },
).index(["delivery"]);

function isStaff(role: string) {
  return role === "editor" || role === "admin";
}

function titleOf(text: string) {
  const title = text.trim();
  if (!title || title.length > 90)
    throw new HttpError(422, "invalid_title", "Enter a title up to 90 characters.", "/title");
  return title;
}

export const directory = query({ access: "authenticated", agents: false }, async ({ db, user }) => {
  if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
  const staff = isStaff(user.role);
  const projects = staff
    ? await db.system.rooms.list({
        columns: { id: true, title: true, client: true, archived: true, account: true },
        orderBy: { id: "desc" },
        limit: 100,
      })
    : await db.system.rooms.list({
        where: { account: user.id, archived: false },
        columns: { id: true, title: true, client: true, archived: true, account: true },
        orderBy: { id: "desc" },
        limit: 100,
      });
  const people = staff
    ? await db.system.clients.list({
        columns: { account: true, label: true },
        orderBy: { id: "desc" },
        limit: 100,
      })
    : await db.system.clients.list({
        where: { account: user.id },
        columns: { account: true, label: true },
        orderBy: { id: "desc" },
        limit: 100,
      });
  return { projects, people };
});

// Requesting access registers the current account, but grants no access itself.
export const registerClient = mutation({ access: "authenticated", agents: false }, async ({ db, user }) => {
  if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
  if (isStaff(user.role)) throw new HttpError(403, "client_only", "Use a client account.");
  const existing = await db.system.clients.get({ account: user.id });
  if (!existing) await db.system.clients.create({ account: user.id, label: user.name.slice(0, 120) });
  return { account: user.id };
});

export const createRoom = mutation(
  { access: "editor", agents: false },
  async ({ db }, input: { account: number; title: string }) => {
    const client = await db.system.clients.get({ account: input.account });
    if (!client) throw new HttpError(422, "missing_client", "Choose a registered client.", "/account");
    const room = await db.system.rooms.create({
      title: titleOf(input.title),
      account: client.account,
      client: client.label,
    });
    return { id: room.id };
  },
);

export const setArchive = mutation(
  { access: "editor", agents: false },
  async ({ db }, input: { roomId: number; archived: boolean }) => {
    const room = await db.system.rooms.get(input.roomId);
    if (!room) throw new HttpError(404, "missing", "Project not found.");
    await db.system.rooms.update(room.id, { archived: input.archived });
    return { id: room.id };
  },
);

export const publishProof = mutation(
  { access: "editor", agents: false },
  async ({ db, files, user }, input: { roomId: number; fileId: number; title: string }) => {
    const room = await db.system.rooms.get(input.roomId);
    if (!room) throw new HttpError(404, "missing", "Project not found.");
    if (room.archived) throw new HttpError(404, "missing", "Open an active project first.");
    const file = await files.proofs.get(input.fileId);
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    if (!file) throw new HttpError(422, "invalid_file", "Upload the file first.");
    if (file.ownerId !== user.id) throw new HttpError(422, "invalid_file", "Upload your file first.");
    const delivery = await db.system.deliveries.create({
      room: room.id,
      title: titleOf(input.title),
      asset: file.id,
    });
    return { id: delivery.id };
  },
);

export const readProject = query(
  { access: "authenticated", agents: false },
  async ({ db, user }, { roomId }: { roomId: number }) => {
    const room = await db.system.rooms.get(roomId);
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    if (!room) throw new HttpError(404, "missing", "Project not found.");
    if (!isStaff(user.role) && (room.archived || room.account !== user.id)) {
      throw new HttpError(404, "missing", "Project not found.");
    }
    return await db.system.deliveries.list({
      where: { room: room.id },
      columns: { id: true, title: true, outcome: true, createdAt: true },
      orderBy: { id: "desc" },
      limit: 100,
    });
  },
);

export const readProof = query(
  { access: "authenticated", agents: false },
  async ({ db, files, user }, { deliveryId }: { deliveryId: number }) => {
    const proof = await db.system.deliveries.get(deliveryId);
    if (!proof) throw new HttpError(404, "missing", "Proof not found.");
    const room = await db.system.rooms.get(proof.room);
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    if (!room) throw new HttpError(404, "missing", "Project not found.");
    if (!isStaff(user.role) && (room.archived || room.account !== user.id)) {
      throw new HttpError(404, "missing", "Proof not found.");
    }
    const asset = await files.proofs.get(proof.asset);
    if (!asset) throw new HttpError(404, "missing_file", "This file is unavailable.");
    const messages = await db.system.feedback.list({
      where: { delivery: proof.id },
      columns: { id: true, sender: true, message: true, kind: true, createdAt: true },
      orderBy: { id: "desc" },
      limit: 100,
    });
    return {
      filename: asset.filename,
      size: asset.size,
      url: asset.url,
      mime: asset.mime,
      outcome: proof.outcome,
      messages,
    };
  },
);

export const postFeedback = mutation(
  { access: "authenticated", agents: false, rateLimit: "30/min" },
  async (
    { db, user },
    input: {
      deliveryId: number;
      kind: "comment" | "approved" | "changes";
      message: string;
      requestId: string;
    },
  ) => {
    const proof = await db.system.deliveries.get(input.deliveryId);
    if (!proof) throw new HttpError(404, "missing", "Proof not found.");
    const room = await db.system.rooms.get(proof.room);
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    if (!room) throw new HttpError(404, "missing", "Project not found.");
    if (room.archived || (!isStaff(user.role) && room.account !== user.id)) {
      throw new HttpError(404, "missing", "Proof not found.");
    }
    const message = input.message.trim();
    if ((!message && input.kind !== "approved") || message.length > 2000) {
      throw new HttpError(422, "invalid_message", "Write a message up to 2,000 characters.", "/message");
    }
    if (!/^[0-9a-f-]{36}$/.test(input.requestId))
      throw new HttpError(422, "invalid_id", "Refresh and try again.");
    const decision = input.kind !== "comment";
    const entryKey = decision ? `review:${proof.id}` : `message:${user.id}:${proof.id}:${input.requestId}`;
    if (!decision) {
      const earlier = await db.system.feedback.get({ entryKey });
      if (earlier) return { id: earlier.id };
    }
    if (decision) {
      if (isStaff(user.role) || room.account !== user.id)
        throw new HttpError(403, "client_only", "Only the client can review a file.");
      if (proof.outcome !== "pending")
        throw new HttpError(409, "reviewed", "A review is already on file. Refresh the project.");
    }
    // A unique decision key makes concurrent approvals and revision requests
    // mutually exclusive. The decision and its timeline entry commit together.
    const entry = await db.system.feedback.create({
      delivery: proof.id,
      entryKey,
      account: user.id,
      sender: user.name.slice(0, 120),
      kind: input.kind,
      message,
    });
    if (decision)
      await db.system.deliveries.update(proof.id, {
        outcome: input.kind === "approved" ? "approved" : "changes",
      });
    return { id: entry.id };
  },
);

// Account zero is a studio-only sample project. It cannot be assigned to a client.
export const sampleProject = mutation(
  { access: "editor", agents: false },
  async ({ db, user, files }, input: { cover: number; mark: number; label: number }) => {
    const room = await db.system.rooms.create({
      title: "Packaging refresh",
      account: 0,
      client: "Rill Coffee",
    });
    for (const id of [input.mark, input.label, input.cover]) {
      const file = await files.proofs.get(id);
      if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
      if (!file) throw new HttpError(422, "invalid_file", "Upload the file first.");
      if (file.ownerId !== user.id)
        throw new HttpError(422, "invalid_file", "Upload the sample files first.");
      const title = id === input.cover ? "Cold brew cans" : id === input.mark ? "Wordmark" : "Roast labels";
      const outcome = id === input.cover ? "pending" : id === input.mark ? "approved" : "changes";
      const proof = await db.system.deliveries.create({ room: room.id, asset: file.id, title, outcome });
      if (outcome === "pending") {
        await db.system.feedback.create({
          delivery: proof.id,
          entryKey: `intro:${proof.id}`,
          account: 0,
          sender: "Jules Rivera",
          kind: "comment",
          message: "The three blends now share one layout. How does the new apricot look next to the green?",
        });
        await db.system.feedback.create({
          delivery: proof.id,
          entryKey: `reply:${proof.id}`,
          account: 0,
          sender: "Lea Brooks",
          kind: "comment",
          message: "I like the contrast. Can we see the caffeine content on the front too?",
        });
      } else {
        await db.system.feedback.create({
          delivery: proof.id,
          entryKey: `review:${proof.id}`,
          account: 0,
          sender: "Lea Brooks",
          kind: outcome,
          message:
            outcome === "approved" ? "The new spacing works well." : "Please increase the roast date size.",
        });
      }
    }
    return { id: room.id };
  },
);

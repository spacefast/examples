import { f, files, mutation, query, table } from "spacepress";
import { HttpError } from "spacepress/server";

// Only the uploader can request a link directly. A client gets a short-lived
// link through readProof, which checks the room before signing anything.
export const proofs = files({
  accept: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  maxBytes: 8 * 1024 * 1024,
  access: { create: "editor", read: "owner", delete: false },
});

// Every write goes through a validated action. The database still applies the
// viewer's permissions to each query and mutation, including relation filters.
const api = { list: false, get: false, create: false, update: false, delete: false };

export const clients = table(
  { account: f.integer(), label: f.text().max(120) },
  {
    agents: false, api: { ...api, list: true },
    access: {
      read: ({ user }) => {
        if (!user) return false;
        if (isStaff(user.role)) return true;
        return { account: user.id };
      },
      create: ({ user, data }) => !!user && data?.account === user.id,
      update: false, delete: false,
    },
  },
);

export const rooms = table(
  {
    title: f.text().max(90),
    account: f.integer(),
    client: f.text().max(120),
    archived: f.boolean().default(false),
  },
  {
    agents: false, api, ui: { hidden: true },
    access: {
      read: ({ user }) => {
        if (!user) return false;
        if (isStaff(user.role)) return true;
        return { account: user.id, archived: false };
      },
      create: "editor", update: "editor", delete: false,
    },
  },
).index(["account", "archived"]);

export const deliveries = table(
  {
    room: f.ref(rooms),
    title: f.text().max(90),
    asset: f.file(proofs),
    outcome: f.select(["pending", "approved", "changes"]).default("pending"),
  },
  {
    agents: false, api, ui: { hidden: true },
    access: {
      read: ({ user }) => {
        if (!user) return false;
        if (isStaff(user.role)) return true;
        return { room: { account: user.id, archived: false } };
      },
      create: "editor",
      update: ({ user }) => {
        if (!user) return false;
        if (isStaff(user.role)) return false;
        return { room: { account: user.id, archived: false }, outcome: "pending" };
      },
      delete: false,
    },
  },
).index(["room"]).index(["asset"], { unique: true });

// A private upload stays with the original project until its owner shares it.
// Unshared files are never part of a client's delivery list or discussion.
export const uploads = table(
  {
    fileId: f.integer(),
    uploader: f.integer(),
    room: f.ref(rooms),
    title: f.text().max(90),
    delivery: f.integer().default(0),
  },
  {
    agents: false, api, ui: { hidden: true },
    access: {
      read: ({ user }) => {
        if (!user) return false;
        if (!isStaff(user.role)) return false;
        return { uploader: user.id };
      },
      create: ({ user, data }) => {
        if (!user) return false;
        return isStaff(user.role) && data?.uploader === user.id;
      },
      update: ({ user }) => {
        if (!user) return false;
        if (!isStaff(user.role)) return false;
        return { uploader: user.id, delivery: 0 };
      },
      delete: false,
    },
  },
).index(["uploader", "room", "delivery"]).index(["uploader", "fileId"], { unique: true });

export const feedback = table(
  {
    delivery: f.ref(deliveries),
    entryKey: f.text().max(125),
    account: f.integer(),
    sender: f.text().max(120),
    message: f.text({ multiline: true }).max(2000),
    kind: f.select(["comment", "approved", "changes"]),
  },
  {
    agents: false, api, ui: { hidden: true },
    access: {
      read: ({ user }) => {
        if (!user) return false;
        if (isStaff(user.role)) return true;
        return { delivery: { room: { account: user.id, archived: false } } };
      },
      create: ({ user, data }) => !!user && (data?.account === user.id || (isStaff(user.role) && data?.account === 0)),
      update: false, delete: false,
    },
  },
).index(["delivery", "entryKey"], { unique: true });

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
  const projects = await db.rooms.list({
    columns: { id: true, title: true, client: true, archived: true, account: true },
    orderBy: { id: "desc" },
    limit: 100,
  });
  return { projects };
});

// Requesting access registers the current account, but grants no access itself.
export const registerClient = mutation({ access: "authenticated", agents: false }, async ({ db, user, once }) => {
  if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
  if (isStaff(user.role)) throw new HttpError(403, "client_only", "Use a client account.");
  return await once(`register:${user.id}`, async () => {
    const existing = await db.clients.get({ account: user.id });
    if (!existing) await db.clients.create({ account: user.id, label: user.name.slice(0, 120) });
    return { account: user.id };
  });
});

export const createRoom = mutation(
  { access: "editor", agents: false },
  async ({ db }, input: { account: number; title: string }) => {
    const client = await db.clients.get({ account: input.account });
    if (!client) throw new HttpError(422, "missing_client", "Choose a registered client.", "/account");
    const room = await db.rooms.create({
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
    const room = await db.rooms.get(input.roomId);
    if (!room) throw new HttpError(404, "missing", "Project not found.");
    await db.rooms.update(room.id, { archived: input.archived });
    return { id: room.id };
  },
);

export const prepareProof = mutation(
  { access: "editor", agents: false },
  async ({ db, files, user }, input: { roomId: number; fileId: number; title: string }) => {
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    const room = await db.rooms.get(input.roomId);
    if (!room) throw new HttpError(404, "missing", "Project not found.");
    const file = await files.proofs.get(input.fileId);
    if (!file || file.ownerId !== user.id)
      throw new HttpError(422, "invalid_file", "Upload your file first.");
    const earlier = await db.uploads.get({ uploader: user.id, fileId: file.id });
    if (earlier) {
      if (earlier.uploader !== user.id || earlier.room !== room.id)
        throw new HttpError(409, "wrong_project", "Return to the original project to share this file.");
      return { fileId: file.id };
    }
    if (await db.deliveries.get({ asset: file.id }))
      throw new HttpError(409, "already_shared", "This file already belongs to a project.");
    // Archiving after a transfer began must not prevent recording its receipt.
    await db.uploads.create({
      uploader: user.id, room: room.id, title: titleOf(input.title), fileId: file.id,
    });
    return { fileId: file.id };
  },
);

export const pendingProofs = query(
  { access: "editor", agents: false },
  async ({ db, user, files }, { roomId, receipt }: { roomId: number; receipt: number }) => {
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    const pending = await db.uploads.list({
      where: { uploader: user.id, room: roomId, delivery: 0 },
      columns: { fileId: true, title: true },
      orderBy: { id: "desc" },
      limit: 100,
    });
    // The browser may have received a file ID just before the draft request failed.
    // Never use a stale receipt for an assigned file or trust a client-supplied owner.
    if (receipt && !(await db.uploads.get({ uploader: user.id, fileId: receipt })) &&
        !(await db.deliveries.get({ asset: receipt }))) {
      const file = await files.proofs.get(receipt);
      if (file && file.ownerId === user.id) pending.unshift({ fileId: file.id, title: file.filename.slice(0, 90) });
    }
    return pending;
  },
);

export const publishProof = mutation(
  { access: "editor", agents: false },
  async ({ db, user }, input: { roomId: number; fileId: number }) => {
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    const upload = await db.uploads.get({ uploader: user.id, fileId: input.fileId });
    if (!upload || upload.uploader !== user.id || upload.room !== input.roomId)
      throw new HttpError(404, "missing", "Pending upload not found.");
    if (upload.delivery) return { id: upload.delivery };
    const room = await db.rooms.get(upload.room);
    if (!room || room.archived)
      throw new HttpError(409, "archived", "This project is archived. Restore it before sharing the saved upload.");
    const delivery = await db.deliveries.create({
      room: room.id,
      title: upload.title,
      asset: upload.fileId,
    });
    await db.uploads.update(upload.id, { delivery: delivery.id });
    return { id: delivery.id };
  },
);

export const readProject = query(
  { access: "authenticated", agents: false },
  async ({ db, user }, { roomId }: { roomId: number }) => {
    const room = await db.rooms.get(roomId);
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    if (!room) throw new HttpError(404, "missing", "Project not found.");
    if (!isStaff(user.role) && (room.archived || room.account !== user.id)) {
      throw new HttpError(404, "missing", "Project not found.");
    }
    return await db.deliveries.list({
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
    const proof = await db.deliveries.get(deliveryId);
    if (!proof) throw new HttpError(404, "missing", "Proof not found.");
    const room = await db.rooms.get(proof.room);
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    if (!room) throw new HttpError(404, "missing", "Project not found.");
    if (!isStaff(user.role) && (room.archived || room.account !== user.id)) {
      throw new HttpError(404, "missing", "Proof not found.");
    }
    const asset = await files.proofs.get(proof.asset);
    if (!asset) throw new HttpError(404, "missing_file", "This file is unavailable.");
    const messages = await db.feedback.list({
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
    const proof = await db.deliveries.get(input.deliveryId);
    if (!proof) throw new HttpError(404, "missing", "Proof not found.");
    const room = await db.rooms.get(proof.room);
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
      const earlier = await db.feedback.get({ delivery: proof.id, entryKey });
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
    const entry = await db.feedback.create({
      delivery: proof.id,
      entryKey,
      account: user.id,
      sender: user.name.slice(0, 120),
      kind: input.kind,
      message,
    });
    if (decision)
      await db.deliveries.update(proof.id, {
        outcome: input.kind === "approved" ? "approved" : "changes",
      });
    return { id: entry.id };
  },
);

// Account zero is a studio-only sample project. It cannot be assigned to a client.
export const sampleProject = mutation(
  { access: "editor", agents: false },
  async ({ db, user, files }, input: { cover: number; mark: number; label: number }) => {
    const room = await db.rooms.create({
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
      if (await db.uploads.get({ uploader: user.id, fileId: id }))
        throw new HttpError(409, "wrong_project", "Only use fresh sample artwork.");
      const title = id === input.cover ? "Cold brew cans" : id === input.mark ? "Wordmark" : "Roast labels";
      const outcome = id === input.cover ? "pending" : id === input.mark ? "approved" : "changes";
      const proof = await db.deliveries.create({ room: room.id, asset: file.id, title, outcome });
      if (outcome === "pending") {
        await db.feedback.create({
          delivery: proof.id,
          entryKey: `intro:${proof.id}`,
          account: 0,
          sender: "Jules Rivera",
          kind: "comment",
          message: "The three blends now share one layout. How does the new apricot look next to the green?",
        });
        await db.feedback.create({
          delivery: proof.id,
          entryKey: `reply:${proof.id}`,
          account: 0,
          sender: "Lea Brooks",
          kind: "comment",
          message: "I like the contrast. Can we see the caffeine content on the front too?",
        });
      } else {
        await db.feedback.create({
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

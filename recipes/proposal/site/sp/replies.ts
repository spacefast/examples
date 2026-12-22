import { f, mutation, query, table } from "spacepress";
import { HttpError } from "spacepress/server";
import { tiers } from "./tiers";

// The studio reads signed proposals at /inbox. A client can only add one through saveReply.
export const replies = table(
  {
    name: f.text().max(120),
    email: f.email().max(191),
    signature: f.text().max(120),
    tier: f.text().max(60),
    price: f.integer(),
    submissionId: f.text().max(36).unique(),
    createdAt: f.timestamp().defaultNow(),
  },
  { agents: false, access: { read: "editor", create: false, update: false, delete: false } },
);

// What the page prints on the signed agreement.
function signed(row: { id: number; name: string; signature: string; tier: string; price: number; createdAt: string }) {
  return {
    reference: `ACME-${String(row.id).padStart(4, "0")}`,
    name: row.name,
    signature: row.signature,
    tier: row.tier,
    price: row.price,
    signedAt: row.createdAt,
  };
}

// A client who lost the response asks here whether the signature arrived. The ID is a random
// one that only their browser knows.
export const receipt = query({ access: "anyone", agents: false }, async (ctx, input: { submissionId: string }) => {
  const [row] = await ctx.db.system.replies.list({ where: { submissionId: input.submissionId }, limit: 1 });
  return row ? signed(row) : null;
});

export const saveReply = mutation(
  { access: "anyone", rateLimit: "10/min", agents: false },
  async (ctx, input: { name: string; email: string; signature: string; tier: string; price: number; submissionId: string }) => {
    const tier = tiers.find((item) => item.id === input.tier);
    if (!tier) throw new HttpError(422, "invalid_input", "Select one of the options.", "/tier");
    // The price comes from tiers.ts, so a changed page can't change what is agreed.
    const reply = {
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      signature: input.signature.trim(),
      tier: tier.name,
      price: tier.price,
      submissionId: input.submissionId,
    };
    if (!reply.name || reply.name.length > 120) {
      throw new HttpError(422, "invalid_input", "Enter a name of 120 characters or fewer.", "/name");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply.email) || reply.email.length > 191) {
      throw new HttpError(422, "invalid_input", "Enter a valid email address.", "/email");
    }
    if (reply.signature.toLowerCase() !== reply.name.toLowerCase()) {
      throw new HttpError(422, "invalid_input", "Signature must match your full name.", "/signature");
    }
    if (!/^[0-9a-f-]{36}$/.test(input.submissionId)) {
      throw new HttpError(422, "invalid_input", "Reload the page and try again.");
    }
    // A retry of the same submission returns the first result instead of a second row.
    return await ctx.once(`reply:${input.submissionId}`, async () => {
      if (input.price !== tier.price) {
        throw new HttpError(
          422,
          "price_changed",
          "The price for the option you chose changed after you opened the page, so nothing was signed. Reload the page to see the new price.",
          "/price",
        );
      }
      const row = await ctx.db.system.replies.create(reply);
      return signed(row);
    });
  },
);

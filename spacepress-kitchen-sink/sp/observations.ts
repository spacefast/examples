import { mutation } from "spacepress";
import { HttpError } from "spacepress/server";
import { walks } from "./walks";

export const reportTide = mutation(
  { access: "anyone", rateLimit: "5/min" },
  async (ctx, input: { slug: string; tide: "low" | "high"; submissionId: string }) => {
    const walk = walks.find((item) => item.slug === input.slug);
    if (!walk) throw new HttpError(404, "not_found", "This walk is unavailable.");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(input.submissionId)) {
      throw new HttpError(422, "invalid_input", "Reload the walk and try again.", "/submissionId");
    }

    return await ctx.once(`tide:${input.submissionId}`, async () => {
      const record = await ctx.db.system.reports.create({ walk: walk.slug, tide: input.tide });
      return { id: record.id };
    });
  },
);

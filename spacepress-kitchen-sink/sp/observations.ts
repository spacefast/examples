import { mutation } from "spacepress";
import { HttpError } from "spacepress/server";
import { walks } from "./walks";

export const reportTide = mutation(
  { access: "anyone", rateLimit: "5/min" },
  async (ctx, input: { slug: string; tide: "low" | "high" }) => {
    const walk = walks.find((item) => item.slug === input.slug);
    if (!walk) throw new HttpError(404, "not_found", "This walk is unavailable.");

    const record = await ctx.db.system.reports.create({ walk: walk.slug, tide: input.tide });
    return { id: record.id };
  },
);

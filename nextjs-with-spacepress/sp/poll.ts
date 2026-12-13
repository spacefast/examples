import { f, mutation, query, table } from "spacepress";
import { HttpError } from "spacepress/server";

export const votes = table(
  { film: f.text().max(20), ballot: f.text().max(36).unique().optional() },
  { access: { read: false, create: false, update: false, delete: false } },
).index(["film"]);

// Only aggregate counts can leave the server.
export const results = query({ access: "anyone" }, async ({ db }) => {
  const dunes = await db.system.votes.count({ where: { film: "dunes" } });
  const lunar = await db.system.votes.count({ where: { film: "lunar" } });
  const pool = await db.system.votes.count({ where: { film: "pool" } });
  return { dunes, lunar, pool };
});

export const vote = mutation(
  { access: "anyone", rateLimit: "5/min" },
  async ({ db }, { film, ballot }: { film: string; ballot: string }) => {
    if (film !== "dunes" && film !== "lunar" && film !== "pool") {
      throw new HttpError(422, "invalid_film", "Pick a film on this program.", "/film");
    }
    if (ballot.length !== 36) {
      throw new HttpError(422, "invalid_ballot", "Use a ballot from this browser.", "/ballot");
    }
    const previous = await db.system.votes.get({ ballot });
    if (previous) {
      await db.system.votes.update(previous.id, { film });
    } else {
      await db.system.votes.create({ film, ballot });
    }
    return { film };
  },
);

import { f, mutation, query, table } from "spacepress";
import { HttpError } from "spacepress/server";

export const votes = table(
  { film: f.text().max(20) },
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
  async ({ db }, { film }: { film: string }) => {
    if (film !== "dunes" && film !== "lunar" && film !== "pool") {
      throw new HttpError(422, "invalid_film", "Pick a film on this program.", "/film");
    }
    await db.system.votes.create({ film });
    return { film };
  },
);

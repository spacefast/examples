import type { RouteCtx, RouteRequest } from "spacepress";
import { csvFile, csvLine } from "../../../csv";

export const access = "editor";

export async function GET(_request: RouteRequest, { db }: RouteCtx) {
  const lines = ["Party,Name,Email,Coming,Guests,Plus one,Meal,Song,Note,Received"];
  for (let offset = 0; ; offset += 100) {
    const rows = await db.replies.list({ orderBy: { id: "asc" }, limit: 100, offset });
    for (const row of rows) {
      lines.push(csvLine([row.party, row.name, row.email, row.attendance, row.guests, row.plusone, row.meal, row.song, row.message, row.createdAt]));
    }
    if (rows.length < 100) break;
  }
  return csvFile("party-replies.csv", lines);
}

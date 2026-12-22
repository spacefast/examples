import type { RouteCtx, RouteRequest } from "spacepress";
import { csvFile, csvLine } from "../../../csv";

export const access = "editor";

export async function GET(_request: RouteRequest, { db }: RouteCtx) {
  const lines = ["Name,Phone,Email,Date,Time,Message,Received"];
  for (let offset = 0; ; offset += 100) {
    const rows = await db.replies.list({ orderBy: { id: "asc" }, limit: 100, offset });
    for (const row of rows) {
      lines.push(csvLine([row.name, row.phone, row.email, row.date, row.time, row.message, row.createdAt]));
    }
    if (rows.length < 100) break;
  }
  return csvFile("listing-replies.csv", lines);
}

import type { RouteCtx, RouteRequest } from "spacepress";
import { csvFile, csvLine } from "../../../csv";

export const access = "editor";

export async function GET(_request: RouteRequest, { db }: RouteCtx) {
  const lines = ["Name,Phone,Service,Barber,Preferred time,Received"];
  for (let offset = 0; ; offset += 100) {
    const rows = await db.replies.list({ orderBy: { id: "asc" }, limit: 100, offset });
    for (const row of rows) {
      lines.push(csvLine([row.name, row.phone, row.service, row.barber, row.when, row.createdAt]));
    }
    if (rows.length < 100) break;
  }
  return csvFile("barber-replies.csv", lines);
}

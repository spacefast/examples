import type { RouteCtx, RouteRequest } from "spacepress";
import { csvFile, csvLine } from "../../../csv";

export const access = "editor";

export async function GET(_request: RouteRequest, { db }: RouteCtx) {
  const lines = ["Name,Email,Street,Bed asked for,Bed size,Note,Received"];
  for (let offset = 0; ; offset += 100) {
    const rows = await db.replies.list({ orderBy: { id: "asc" }, limit: 100, offset });
    for (const row of rows) {
      lines.push(csvLine([row.name, row.email, row.street, row.bed ? String(row.bed) : "", row.size, row.note, row.createdAt]));
    }
    if (rows.length < 100) break;
  }
  return csvFile("garden-replies.csv", lines);
}

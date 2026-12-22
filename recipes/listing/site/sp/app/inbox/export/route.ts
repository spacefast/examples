import type { RouteCtx, RouteRequest } from "spacepress";

export const access = "editor";

// A leading apostrophe stops a spreadsheet from running a reply as a formula.
function cell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function GET(_request: RouteRequest, { db }: RouteCtx) {
  const lines = ["Name,Phone,Email,Date,Time,Message,Received"];
  for (let offset = 0; ; offset += 100) {
    const rows = await db.replies.list({ orderBy: { id: "asc" }, limit: 100, offset });
    for (const row of rows) {
      lines.push([row.name, row.phone, row.email, row.date, row.time, row.message, row.createdAt].map((value) => cell(value ?? "")).join(","));
    }
    if (rows.length < 100) break;
  }
  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="listing-replies.csv"',
      "Cache-Control": "private, no-store",
    },
  });
}

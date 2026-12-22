import type { RouteCtx, RouteRequest } from "spacepress";

export const access = "editor";

// A leading apostrophe stops a spreadsheet from running a reply as a formula.
function cell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function GET(_request: RouteRequest, { db }: RouteCtx) {
  const lines = ["Name,Email,Coming,Guests,Meal,Song,Note,Wedding,Received"];
  for (let offset = 0; ; offset += 100) {
    const rows = await db.replies.list({ orderBy: { id: "asc" }, limit: 100, offset });
    for (const row of rows) {
      lines.push([row.name, row.email, row.attendance, row.guests, row.meal, row.song, row.note, row.wedding, row.createdAt].map((value) => cell(value ?? "")).join(","));
    }
    if (rows.length < 100) break;
  }
  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="invitation-replies.csv"',
      "Cache-Control": "private, no-store",
    },
  });
}

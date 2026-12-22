import type { RouteCtx, RouteRequest } from "spacepress";

export const access = "editor";

// A leading apostrophe stops a spreadsheet from running a reply as a formula.
function cell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function GET(_request: RouteRequest, { db }: RouteCtx) {
  const lines = ["Name,Email,Pledge,Note,Anonymous,On the wall,Received"];
  for (let offset = 0; ; offset += 100) {
    const rows = await db.replies.list({ orderBy: { id: "asc" }, limit: 100, offset });
    for (const row of rows) {
      lines.push([row.name, row.email, String(row.amount), row.note, row.anonymous ? "yes" : "no", row.approved ? "yes" : "no", row.createdAt].map((value) => cell(value ?? "")).join(","));
    }
    if (rows.length < 100) break;
  }
  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="fundraiser-replies.csv"',
      "Cache-Control": "private, no-store",
    },
  });
}

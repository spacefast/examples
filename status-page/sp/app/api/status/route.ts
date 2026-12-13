import { readStatus } from "../../../read";

export const access = "anyone";

export async function GET() {
  const report = await readStatus("");
  return Response.json(report, { headers: { "Cache-Control": "no-store" } });
}

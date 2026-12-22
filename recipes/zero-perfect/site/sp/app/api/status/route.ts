import type { RouteCtx, RouteRequest } from "spacepress";

export const access = "anyone";

export async function GET(_request: RouteRequest, { db }: RouteCtx) {
  const total = await db.items.count();
  const done = await db.items.count({ where: { done: true } });
  return Response.json(
    { status: "ok", items: { total, open: total - done, done }, checkedAt: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  );
}

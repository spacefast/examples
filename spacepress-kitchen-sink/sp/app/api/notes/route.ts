import type { RouteCtx, RouteRequest } from "spacepress";
import { walks } from "../../../walks";

export const access = "anyone";

export async function GET(_request: RouteRequest, { db }: RouteCtx) {
  const updates = await db.updates.list({
    where: { status: "published" },
    columns: { title: true, walk: true },
    orderBy: { publishedAt: "desc" },
    limit: 20,
  });
  return Response.json({
    walks: walks.map(({ slug, title, start, summary }) => ({ slug, title, start, summary })),
    updates,
  });
}

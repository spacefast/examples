import type { RouteRequest } from "spacepress/app";
import { findRemix } from "../../../../remixes";

export const access = "anyone";

export function GET({ params }: RouteRequest) {
  const data = findRemix(params.space ?? "");
  return data
    ? Response.json({ data })
    : Response.json({ error: "Unknown example" }, { status: 404 });
}

import type { RouteRequest } from "spacepress/app";
import { findRemix } from "../../../../remixes";

export const access = "anyone";

export function GET({ params }: RouteRequest) {
  const remix = findRemix(params.space ?? "");
  return {
    status: remix ? 200 : 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Content-Type-Options": "nosniff" },
    body: remix ? remix.prompt : "Unknown example",
  };
}

"use worker";

import type { RouteContext } from "../../../_generated/worker";

export async function GET(request: Request, { env }: RouteContext) {
  const term = new URL(request.url).searchParams.get("term")?.trim();
  if (!term) {
    return Response.json({ error: "Enter a search term." }, { status: 400 });
  }
  const { data } = await env.SPACE.action("findWorkshops", { term });
  return Response.json(data);
}

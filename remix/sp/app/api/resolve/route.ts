import type { RouteRequest } from "spacepress/app";
import { dashboard, resolveSource } from "../../../source";

export const access = "anyone";

export function GET({ query }: RouteRequest) {
  const source = resolveSource(query.get("git") ?? "", query.get("ref") ?? "");
  if (!source)
    return Response.json(
      { error: "Use a public GitHub, GitLab or Spacefast source URL." },
      { status: 400 },
    );
  return Response.json({ data: { source, remixUrl: dashboard(source) } });
}

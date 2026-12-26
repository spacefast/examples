import { catalog } from "../../../catalog.generated";

export const access = "anyone";

export function GET() {
  return Response.json({ data: catalog });
}

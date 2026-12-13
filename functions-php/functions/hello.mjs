import { readBody } from "./_body.mjs";

export async function POST(request) {
  const received = await readBody(request);
  const name = typeof received?.name === "string" ? received.name.trim() : "";
  return Response.json({ hello: name || "world", runtime: "javascript", received });
}

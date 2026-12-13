import { readBody } from "./_body.mjs";

export async function POST(request) {
  const body = await readBody(request);
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message) {
    return Response.json(
      { accepted: false, error: "Send a non-empty message." },
      { status: 422 },
    );
  }

  // Like PHP's strlen, count UTF-8 bytes. Keep the preview on a character boundary.
  const bytes = new TextEncoder().encode(message);
  const preview = new TextDecoder().decode(bytes.subarray(0, 120), { stream: true });
  return Response.json(
    { accepted: true, length: bytes.length, preview },
    { status: 202 },
  );
}

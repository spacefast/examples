export async function POST(request: Request): Promise<Response> {
  // The page sends JSON. A browser without JavaScript submits the form directly.
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  const email = type === "application/x-www-form-urlencoded" || type === "multipart/form-data"
    ? (await request.formData().catch(() => null))?.get("email")
    : (await request.json().catch(() => null))?.email;
  if (typeof email !== "string" || !email.includes("@")) {
    return Response.json({ error: "valid_email_required" }, { status: 422 });
  }
  return Response.json({ ok: true, email }, { status: 202 });
}

export function GET(): Response {
  return Response.json({ ok: true, endpoint: "newsletter", accepts: ["POST"] });
}

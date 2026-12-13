"use worker";

import type { RouteContext } from "../../../_generated/worker";

export async function POST(request: Request, { env }: RouteContext) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: "Use the workshop site." }, { status: 403 });
  }
  if (request.headers.get("content-type")?.split(";")[0]?.trim() !== "application/json") {
    return Response.json({ error: "Send JSON." }, { status: 415 });
  }
  // Never send a cookieless write as the Space service. The app verifies the session.
  const cookies = request.headers.get("cookie") ?? "";
  if (new TextEncoder().encode(cookies).length > 8192 ||
      !/(?:^|;\s*)wordpress_logged_in_[^=;\s]+=[^;\s]+/.test(cookies)) {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }
  const input: unknown = await request.json().catch(() => null);
  if (
    !input ||
    typeof input !== "object" ||
    !("bookingId" in input) ||
    typeof input.bookingId !== "number" ||
    !Number.isSafeInteger(input.bookingId) ||
    input.bookingId < 1
  ) {
    return Response.json({ error: "Enter a booking ID." }, { status: 400 });
  }
  try {
    const { data } = await env.SPACE.action("confirmBooking", { bookingId: input.bookingId });
    return Response.json(data);
  } catch (error) {
    if (error instanceof Error && "status" in error) {
      switch (error.status) {
        case 401:
          return Response.json({ error: "Sign in first." }, { status: 401 });
        case 403:
          return Response.json({ error: "Access denied." }, { status: 403 });
        case 404:
          return Response.json({ error: "Booking not found." }, { status: 404 });
        case 409:
          return Response.json({ error: "Registration is closed." }, { status: 409 });
      }
    }
    throw error;
  }
}

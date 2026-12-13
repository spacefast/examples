export function GET() {
  // Let the browser send its session cookie directly to Spacefast.
  return new Response(null, {
    status: 302,
    headers: {
      Location: "/__spacefast/access/session",
      "Cache-Control": "private, no-store",
    },
  });
}

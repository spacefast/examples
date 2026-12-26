import type { RouteCtx, RouteRequest } from "spacepress";
import { home_url } from "spacepress/server/wp";

export const access = "authenticated";

function utc(ms: number) {
  return new Date(ms).toISOString().slice(0, 19).replaceAll("-", "").replaceAll(":", "") + "Z";
}

function calendarText(value: string) {
  return value.replaceAll("\\", "\\\\").replace(/\r\n|\r|\n/g, "\\n").replaceAll(",", "\\,").replaceAll(";", "\\;");
}

export async function GET(request: RouteRequest, { db, user }: RouteCtx) {
  const hour = Number(request.params.hour);
  const now = Date.now();
  const unavailable = new Response("Session unavailable.", {
    status: 404,
    headers: { "Cache-Control": "private, no-store" },
  });
  if (!user || String(hour) !== request.params.hour || !Number.isInteger(hour) || hour > 1000000 || hour * 3600000 <= now) {
    return unavailable;
  }
  const slot = await db.slots.get({ hour });
  if (!slot || slot.owner !== user.id || slot.state !== "booked" || !slot.session) return unavailable;

  // A new reservation at the same hour is a different event. Importing twice keeps its identity.
  const uid = calendarText(home_url(`/calendar/${hour}/${slot.revision}`));
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Stillroom//Studio sessions//EN",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${utc(now)}`,
    `DTSTART:${utc(hour * 3600000)}`,
    `DTEND:${utc((hour + 1) * 3600000)}`,
    `SUMMARY:${calendarText(slot.session)} at Stillroom`,
    "LOCATION:Stillroom\\, Reykjavík",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="stillroom-${hour}.ics"`,
      "Cache-Control": "private, no-store",
    },
  });
}

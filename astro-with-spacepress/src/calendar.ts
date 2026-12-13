import ical from "ical-generator";
import { day, duration, start, type Workshop } from "./program.ts";

export function calendar(agenda: Workshop[]) {
  const file = ical({ name: "Field School" });
  for (const workshop of agenda) {
    file.createEvent({
      id: `${day}-${workshop.slug}@field-school`,
      start: new Date(start(workshop)),
      end: new Date(start(workshop) + duration),
      summary: workshop.title,
      description: `With ${workshop.speaker}`,
      location: workshop.location,
    });
  }
  return file.toString();
}

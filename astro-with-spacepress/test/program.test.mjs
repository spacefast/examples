import assert from "node:assert/strict";
import test from "node:test";
import { calendar } from "../src/calendar.ts";
import { conflicts, filter, readAgenda, savedWorkshops, timetable } from "../src/program.ts";

const walk = {
  slug: "first-light",
  startTime: "08:30",
  title: "Reeds, sand & sea",
  location: "Reed beds",
  speaker: "Mira Vale",
};

test("live changes keep other printed workshops and their saved places", () => {
  const later = { ...walk, slug: "portraits", startTime: "14:00" };
  const bonus = { ...walk, slug: "studio", startTime: "09:30" };
  const moved = { ...walk, startTime: "11:00" };
  const printed = [walk, later];
  const saved = [walk.slug, later.slug];
  const updated = timetable(printed, [moved, bonus]);
  assert.deepEqual(updated, [bonus, moved, later]);
  assert.deepEqual(savedWorkshops(updated, saved), [moved, later]);
  assert.deepEqual(timetable(printed, []), [walk, later]);
});

test("a saved workshop can move without losing its place in the agenda", () => {
  const saved = readAgenda('["first-light"]');
  const moved = { ...walk, location: "North jetty", startTime: "10:00" };
  const agenda = savedWorkshops([{ ...walk, slug: "another" }, moved], saved);
  assert.deepEqual(filter(agenda, "  JETTY "), [moved]);
  assert.deepEqual(filter(agenda, "Reed beds"), []);
  assert.throws(() => readAgenda('{"broken":true}'), /Unreadable/);
});

test("only distinct overlapping sessions clash, including across the hour", () => {
  const other = { ...walk, slug: "portraits", startTime: "09:59" };
  assert.equal(conflicts(walk, [walk]), false);
  assert.equal(conflicts(walk, [other]), true);
  assert.equal(conflicts(walk, [{ ...other, startTime: "10:00" }]), false);
});

test("calendar exports the saved workshop in UTC, independent of the visitor's time zone", () => {
  const lines = calendar([walk]).split("\r\n");
  assert.deepEqual(
    lines.filter((line) => /^(UID|DTSTART|DTEND|SUMMARY|LOCATION):/.test(line)),
    [
      "UID:2027-06-12-first-light@field-school",
      "DTSTART:20270612T073000Z",
      "DTEND:20270612T090000Z",
      "SUMMARY:Reeds\\, sand & sea",
      "LOCATION:Reed beds",
    ],
  );
});

test("an editor can omit the leading zero or leave a time undecided", () => {
  const rows = timetable([
    { ...walk, slug: "later", startTime: "25:00" },
    { ...walk, startTime: "9:30", location: null },
  ]);
  assert.deepEqual(
    rows.map((row) => row.startTime),
    ["09:30", ""],
  );
  assert.deepEqual(filter(rows, "boathouse"), [rows[0]]);
  assert.equal(conflicts(rows[0], rows), false);
  assert.match(calendar([rows[0]]), /DTSTART:20270612T083000Z/);
});

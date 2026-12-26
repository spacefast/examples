import assert from "node:assert/strict";

const button = (page, name) => page.getByRole("button", { name, exact: typeof name === "string" });
const msPerHour = 3600000;
const date = (hour) => new Date(hour * msPerHour).toISOString().slice(0, 10);

// Send as the actual signed-in visitor. The UI hides other people's actions,
// so permission checks have to go through the REST endpoint as well.
async function request(page, path, body) {
  return page.evaluate(async ({ path, body }) => {
    const headers = { "Content-Type": "application/json" };
    if (document.querySelector('[data-signed-in="yes"]')) {
      const session = document.getElementById("wp-script-module-data-@spacepress/client");
      const nonce = session && JSON.parse(session.textContent).nonce;
      if (!nonce) throw new Error("Missing session data.");
      headers["X-WP-Nonce"] = nonce;
    }
    const response = await fetch("/wp-json/spacepress/v1/" + path, {
      method: body ? "POST" : "GET",
      headers,
      body: body && JSON.stringify(body),
    });
    return { status: response.status, result: await response.json() };
  }, { path, body });
}

export async function flow({ page, member, other, guest, shot }) {
  await page.setViewportSize({ width: 1366, height: 920 });
  const sample = page.waitForResponse((response) =>
    new URL(response.url()).pathname === "/wp-json/wp-abilities/v1/abilities/booking/sample-week/run",
  );
  await button(page, "Load sample week").click();
  assert.equal((await sample).status(), 200);
  await button(page, /^Inga Jóns/).waitFor();
  await button(page, "Dismiss").click();
  for (const [size, width, height] of [["desktop", 1366, 920], ["mobile", 390, 844]]) {
    await page.setViewportSize({ width, height });
    await button(page, /^Inga Jóns/).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await shot(page, size);
  }

  // Open three appointments for next week from a phone, then close one.
  await button(page, "Next week").click();
  await button(page, "Add hours").click();
  const day = await page.getByLabel("Date", { exact: true }).inputValue();
  const first = Date.parse(day + "T00:00:00Z") / msPerHour;
  await page.getByLabel("Until").selectOption("12");
  await button(page, "Open hours").click();
  await button(page, /^Available .*11:00–/).click();
  await button(page, "Close this hour").click();
  await button(page, /^Open .*11:00–/).waitFor();
  await page.reload();
  await button(page, /^Open .*11:00–/).waitFor();
  assert.equal(await button(page, /^Available/).count(), 2);

  const firstSlot = { hour: first + 9, revision: 1 };
  const details = { client: "Maya Chen", email: "studio-maya@example.com", session: "Family", notes: "Two siblings" };
  const url = new URL("/?from=" + date(first), page.url()).href;
  await Promise.all([member.goto(url), other.goto(url), guest.goto(url)]);
  assert.ok([401, 403].includes((await request(guest, "actions/reserve", { ...firstSlot, ...details })).status));
  assert.equal((await request(member, "actions/setHours", { hour: first + 10, open: false, length: 1 })).status, 403);

  await button(member, /^Available .*09:00–/).click();
  await member.getByRole("combobox", { name: "Session" }).selectOption(details.session);
  await member.getByLabel("Client name").fill(details.client);
  await member.getByLabel("Contact email").fill(details.email);
  await member.getByLabel("Session notes").fill(details.notes);
  await button(member, "Confirm booking").click();
  await member.getByText(/^Booked for /).waitFor();
  await member.reload();
  await button(member, /^Maya Chen/).waitFor();

  for (const viewer of [guest, other]) {
    const week = await request(viewer, "actions/calendar?" + new URLSearchParams({ input: JSON.stringify({ first }) }));
    assert.equal(week.status, 200);
    assert.equal(week.result.data.slots[0].state, "booked");
    assert.doesNotMatch(JSON.stringify(week.result), /Maya Chen|studio-maya|Two siblings/);
    const raw = await request(viewer, "slots");
    assert.doesNotMatch(JSON.stringify(raw.result), /Maya Chen|studio-maya|Two siblings/);
    const live = await request(viewer, "_live", {
      queries: [{ kind: "scheduleHistory", op: "count" }, { kind: "slots", op: "list" }],
    });
    const [history, slots] = live.result.data.results;
    assert.ok([401, 403].includes(history.error.status), "Only staff can subscribe to history.");
    assert.equal(slots.error.status, 405, "Slots must only be read through the calendar and sessions.");
  }
  assert.equal((await request(other, "actions/cancelSession", { hour: first + 9, revision: 2 })).status, 403);
  // The staff calendar follows other sessions through the native history subscription.
  await button(page, /^Maya Chen/).click({ timeout: 45_000 });
  await page.getByText(details.notes).waitFor();
  await button(page, "Close").click();
  // Fill a page in reverse order, then book one more hour on the next page.
  const laterDay = first + 168;
  const group = { ...details, client: "Group booking", session: "Portrait", revision: 1 };
  assert.equal((await request(page, "actions/setHours", { hour: laterDay + 9, open: true, length: 5 })).status, 200);
  for (const hour of [12, 11, 10, 9]) {
    assert.equal((await request(member, "actions/reserve", { ...group, hour: laterDay + hour })).status, 200);
  }
  const dialog = member.getByRole("dialog");
  const more = button(dialog, "Show more sessions");
  const portraits = button(dialog, /Portrait/);
  await button(member, "My sessions").click();
  await portraits.last().waitFor();
  assert.equal(await portraits.count(), 4);
  assert.equal(await more.count(), 0);

  const calendar = dialog.getByRole("link", { name: /Add Family to calendar/ });
  const href = await calendar.getAttribute("href");
  assert.equal(href, `/calendar/${firstSlot.hour}/`);
  const downloaded = member.waitForEvent("download");
  await calendar.click();
  const file = await downloaded;
  assert.equal(file.suggestedFilename(), `stillroom-${firstSlot.hour}.ics`);
  assert.equal(await file.failure(), null);
  const event = await member.request.get(href);
  assert.equal(event.status(), 200);
  assert.match(event.headers()["content-type"], /^text\/calendar;\s*charset=utf-8/i);
  assert.match(event.headers()["content-disposition"], /attachment;.*\.ics/);
  assert.match(event.headers()["cache-control"], /private/);
  assert.match(event.headers()["cache-control"], /no-store/);
  const ics = await event.text();
  const dayKey = date(first).replaceAll("-", "");
  assert.match(ics, /^BEGIN:VCALENDAR\r\nVERSION:2\.0\r\n/);
  assert.match(ics, /\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n$/);
  assert.match(ics, /\r\nDTSTAMP:\d{8}T\d{6}Z\r\n/);
  assert.ok(ics.includes(`\r\nDTSTART:${dayKey}T090000Z\r\nDTEND:${dayKey}T100000Z\r\n`));
  assert.ok(ics.includes("SUMMARY:Family at Stillroom\r\nLOCATION:Stillroom\\, Reykjavík\r\n"));
  assert.doesNotMatch(ics, /Maya Chen|studio-maya|Two siblings/);
  for (const viewer of [other, page]) {
    const denied = await viewer.request.get(href);
    assert.equal(denied.status(), 404);
    assert.doesNotMatch(await denied.text(), /VCALENDAR|Family/);
  }
  const guestEvent = await guest.request.get(href, { maxRedirects: 0 });
  assert.ok([401, 403].includes(guestEvent.status()), `Guest got ${guestEvent.status()}`);
  assert.equal((await member.request.get("/calendar/9/")).status(), 404);
  await button(dialog, "Close").click();

  assert.equal((await request(member, "actions/reserve", { ...group, hour: laterDay + 13 })).status, 200);
  await button(member, "My sessions").click();
  await more.waitFor();
  assert.equal(await portraits.count(), 4);
  await more.click();
  await button(dialog, /Portrait .*13:00–/).waitFor();
  assert.deepEqual((await portraits.allTextContents()).map(text => text.match(/(\d\d):00–/)[1]), ["09", "10", "11", "12", "13"]);
  assert.equal(await more.count(), 0);
  await shot(member, "sessions");
  await button(dialog, /Portrait .*13:00–/).click();
  await button(member, /^Group booking .*13:00–/).waitFor();
  assert.equal(new URL(member.url()).searchParams.get("from"), date(laterDay));

  await button(member, "My sessions").click();
  await button(dialog, /Family/).click();
  await button(member, /^Maya Chen/).click();
  await button(member, "Cancel booking").click();
  await member.getByText("Booking cancelled.").waitFor();
  assert.equal((await member.request.get(href)).status(), 404, "Cancelled sessions must not export.");
  await button(page, /^Available .*09:00–/).waitFor({ timeout: 45_000 });
  await member.reload();
  await button(member, /^Available .*09:00–/).waitFor();

  // An old reservation request cannot claim the newly released time.
  assert.equal((await request(member, "actions/reserve", { ...details, ...firstSlot })).status, 409);
  const reopened = { ...firstSlot, revision: 3 };
  const race = await Promise.all([
    request(member, "actions/reserve", { ...details, ...reopened }),
    request(other, "actions/reserve", { ...details, ...reopened, client: "Noah Patel", email: "noah@example.com" }),
  ]);
  assert.deepEqual(race.map((response) => response.status).sort(), [200, 409]);
  const finalWeek = await request(page, "actions/calendar?" + new URLSearchParams({ input: JSON.stringify({ first }) }));
  const booked = finalWeek.result.data.slots.filter((slot) => slot.state === "booked");
  assert.equal(booked.length, 1);
  assert.equal(booked[0].revision, 4);
  assert.equal(booked[0].client, race[0].status === 200 ? "Maya Chen" : "Noah Patel");
}

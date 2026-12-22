(function () {
  "use strict";

  /* The services. status is "up", "degraded", "down" or "maint".
     history lists the last 90 days: how many days ago, what it was, how many
     minutes it lasted and the report it belongs to. A real page reads this from
     monitoring. Keep the dates in index.html in step with it. */
  const COMPONENTS = [
    { name: "API", about: "REST and GraphQL endpoints", status: "up",
      history: [{ ago: 7, state: "down", minutes: 14, report: "incident-api" }] },
    { name: "Dashboard", about: "Web console", status: "up",
      history: [{ ago: 19, state: "degraded", minutes: 38, report: "incident-dashboard" }] },
    { name: "Webhooks", about: "Event delivery to your endpoints", status: "degraded",
      answer: "Webhooks in eu-central-1 are degraded.",
      history: [{ ago: 0, state: "degraded", minutes: 62, report: "active-incident" }] },
    { name: "CDN", about: "Static assets and file downloads", status: "up", history: [] },
    { name: "Database", about: "Primary Postgres cluster (us-east-1)", status: "up",
      history: [{ ago: 32, state: "maint", minutes: 52, report: "incident-database" }] },
  ];
  const DAYS = 90;
  const LABEL = { up: "Operational", degraded: "Degraded performance", down: "Partial outage", maint: "Under maintenance" };
  const DAY = 86400000;
  const loaded = new Date();

  const $ = (id) => document.getElementById(id);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  /* ---------- Dates. Everything is counted from today, in UTC. ---------- */
  const format = (options) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options });
  const day = format({ month: "short", day: "numeric" });
  const longDay = format({ month: "long", day: "numeric", year: "numeric" });
  const clock = format({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const pacific = format({ timeZone: "America/Los_Angeles", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const daysAgo = (n, at) => {
    const [h, m] = (at || "00:00").split(":").map(Number);
    return new Date(Date.UTC(loaded.getUTCFullYear(), loaded.getUTCMonth(), loaded.getUTCDate() - n, h, m));
  };
  document.querySelectorAll("time[data-days], time[data-minutes-ago]").forEach((time) => {
    const { days, at, minutesAgo, date } = time.dataset;
    const when = minutesAgo ? new Date(loaded - minutesAgo * 60000) : daysAgo(Number(days), at);
    time.dateTime = when.toISOString();
    time.textContent = date !== undefined ? longDay.format(when) : day.format(when) + ", " + clock.format(when) + " UTC";
  });
  document.querySelectorAll("[data-window]").forEach((p) => {
    const start = daysAgo(Number(p.dataset.days), p.dataset.at);
    const end = new Date(start.getTime() + p.dataset.length * 60000);
    p.textContent = "Window: " + clock.format(start) + " to " + clock.format(end) + " UTC (" +
      pacific.format(start) + " to " + pacific.format(end) + " PT)";
  });
  document.querySelector("[data-year]").textContent = loaded.getUTCFullYear();

  /* ---------- One line per service ---------- */
  const uptime = (c) => {
    const lost = c.history.reduce((sum, e) => sum + (e.state === "maint" ? 0 : e.minutes), 0);
    return 100 * (1 - lost / (DAYS * 1440));
  };
  const list = $("component-list");
  COMPONENTS.forEach((c) => {
    const row = el("li", "service");
    row.append(el("h3", "", c.name), el("p", "about", c.about));
    const state = el("p", "state");
    state.append(el("b", "is-" + c.status, LABEL[c.status]), el("span", "", uptime(c).toFixed(2) + "% uptime"));
    const days = el("div", "days");
    days.setAttribute("role", "group");
    days.setAttribute("aria-label", c.name + ": " + LABEL[c.status] + ", " + uptime(c).toFixed(2) + "% uptime over 90 days");
    c.history.forEach((e) => {
      const mark = el("a", "mark m-" + e.state + (e.ago === 0 ? " is-today" : ""));
      mark.href = "#" + e.report;
      mark.style.left = 100 * (1 - (e.ago + 0.5) / DAYS) + "%";
      const what = { maint: "Maintenance", down: "Major outage" }[e.state] || LABEL[e.state];
      mark.setAttribute("aria-label", c.name + ", " + day.format(daysAgo(e.ago)) + ": " + what + " for " + e.minutes + " minutes");
      days.append(mark);
    });
    row.append(state, days);
    list.append(row);
  });
  const average = COMPONENTS.reduce((sum, c) => sum + uptime(c), 0) / COMPONENTS.length;
  document.querySelector("[data-overall]").textContent = average.toFixed(2) + "% uptime over 90 days";

  /* A cursor across all five lines, so two services can be compared on one day. */
  const lines = $("lines");
  const cursor = document.querySelector("[data-cursor]");
  const label = cursor.firstElementChild;
  lines.addEventListener("pointermove", (e) => {
    const box = lines.querySelector(".days").getBoundingClientRect();
    const at = (e.clientX - box.left) / box.width;
    cursor.hidden = at < 0 || at > 1;
    if (cursor.hidden) return;
    const ago = DAYS - 1 - Math.min(DAYS - 1, Math.floor(at * DAYS));
    label.textContent = ago ? day.format(daysAgo(ago)) : "Today";
    const edge = lines.getBoundingClientRect();
    const x = e.clientX - edge.left;
    cursor.style.left = x + "px";
    const half = label.offsetWidth / 2;
    label.style.marginLeft = Math.max(half - x, 0) + Math.min(edge.width - x - half, 0) + "px";
  });
  lines.addEventListener("pointerleave", () => (cursor.hidden = true));

  /* ---------- Yes or no ---------- */
  const order = ["up", "maint", "degraded", "down"];
  const worst = COMPONENTS.reduce((a, c) => (order.indexOf(c.status) > order.indexOf(a.status) ? c : a));
  const answers = {
    up: ["Yes.", "All systems are operational."],
    maint: ["Planned.", "Scheduled maintenance is in progress."],
    degraded: ["No.", worst.answer || worst.name + " is degraded."],
    down: ["No.", "Some systems are experiencing an outage."],
  };
  const banner = $("overall-banner");
  banner.dataset.state = worst.status;
  banner.querySelector("[data-word]").textContent = answers[worst.status][0];
  // Region names such as eu-central-1 must not break at their hyphens.
  banner.querySelector("[data-why]").replaceChildren(...answers[worst.status][1].split(/(\S+-\S+)/).map((part, i) =>
    i % 2 ? el("span", "nb", part) : part));
  $("active-incident").hidden = !COMPONENTS.some((c) => c.status !== "up" && c.history.some((e) => e.report === "active-incident"));

  /* ---------- Last updated ---------- */
  const updated = $("last-updated");
  const tick = () => {
    const minutes = Math.round((Date.now() - loaded) / 60000);
    updated.dateTime = loaded.toISOString();
    updated.textContent = minutes < 1 ? "just now" : minutes === 1 ? "a minute ago"
      : minutes < 60 ? minutes + " minutes ago" : day.format(loaded) + ", " + clock.format(loaded) + " UTC";
  };
  tick();
  setInterval(tick, 30000);

  /* ---------- Subscribe ---------- */
  const STORAGE_KEY = "northwind-status-saved";
  const form = $("subscribe-form");
  const input = $("email");
  const error = $("email-error");
  const showSaved = (email) => {
    $("success-email").textContent = email;
    form.hidden = true;
    $("subscribe-success").hidden = false;
  };
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) showSaved(saved);
  } catch { /* Storage can be blocked. The form then shows again next time. */ }

  input.addEventListener("input", () => {
    input.removeAttribute("aria-invalid");
    error.hidden = true;
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      input.setAttribute("aria-invalid", "true");
      error.hidden = false;
      input.focus();
      return;
    }
    if (!(await saveReply(form, { email }))) return;
    try { localStorage.setItem(STORAGE_KEY, email); } catch { /* See above. */ }
    showSaved(email);
  });
})();

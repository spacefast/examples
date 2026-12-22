/* Northpeak: one launch date drives the count, the sky and the sun. */
(function () {
  "use strict";

  // For a real launch, use one date: const LAUNCH = new Date("2027-03-16T16:00:00Z");
  // The page changes to "Early access is open" once it has passed.
  // This example always counts to the next March 16, so it never goes stale.
  const LAUNCH = nextMarch16();
  // Dawn starts this many days before launch. Until then it is night.
  const DAWN = 120;

  function nextMarch16() {
    const year = new Date().getUTCFullYear();
    const date = new Date(Date.UTC(year, 2, 16, 16));
    // Leave the launch state up for one day before counting to the next one.
    return Date.now() < date.getTime() + 86400000 ? date : new Date(Date.UTC(year + 1, 2, 16, 16));
  }

  const $ = (selector) => document.querySelector(selector);
  const root = document.documentElement;
  const DAY = 86400000;

  /* ---- The sky --------------------------------------------------------
     p runs from 0 (night) to 1 (launch day). The upper sky stays dark enough
     for white text until launch, and the light gathers along the horizon.   */
  const SKY = [
    //  p     top        mid        low        far ridge  peak
    [0.0, "#0b1030", "#1b2350", "#41386c", "#2c2c59", "#1c2148"],
    [0.35, "#121a48", "#2f3470", "#a8637f", "#55426f", "#2a2850"],
    [0.7, "#1c3368", "#4c4f8c", "#ef9a78", "#7e5877", "#362f58"],
    [0.98, "#285084", "#54639c", "#ffc78c", "#a3707e", "#463a60"],
    [1.0, "#8cc4ec", "#cfe6f4", "#fff0cd", "#a9b9d2", "#5d6f9c"],
  ];
  const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mix = (a, b, t) => {
    const to = channels(b);
    return "rgb(" + channels(a).map((v, i) => Math.round(v + (to[i] - v) * t)).join(" ") + ")";
  };
  function paint(p) {
    const i = Math.max(1, SKY.findIndex((stop) => stop[0] >= p));
    const [a, b] = [SKY[i - 1], SKY[i]];
    const t = (p - a[0]) / (b[0] - a[0]);
    ["--top", "--mid", "--low", "--far", "--peak"].forEach((name, n) => root.style.setProperty(name, mix(a[n + 1], b[n + 1], t)));
    root.style.setProperty("--light", p.toFixed(3));
    root.style.setProperty("--sun-y", (420 - p * 430).toFixed(1));
    root.style.setProperty("--on-sky", p >= 1 ? "#0d1230" : "#fff");
  }

  const progress = () => Math.min(1, Math.max(0, 1 - (LAUNCH - Date.now()) / DAY / DAWN));
  // Up to launch day itself, stop just short of full daylight.
  const now = () => (Date.now() >= LAUNCH ? 1 : Math.min(0.98, progress()));

  // On load the sun climbs from night to where it is today, once.
  const target = now();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || target === 1) paint(target);
  else {
    const start = performance.now();
    const climb = (time) => {
      const t = Math.min(1, Math.max(0, (time - start) / 1800));
      paint(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(climb);
    };
    paint(0);
    requestAnimationFrame(climb);
  }

  /* ---- The count ------------------------------------------------------ */
  const days = $("[data-days]");
  const label = $("[data-days-label]");
  const clock = $("[data-clock]");
  const unit = (n, name) => n + " " + name + (n === 1 ? "" : "s");
  $("[data-target]").textContent = "Target launch: " +
    new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(LAUNCH);

  function tick() {
    const left = Math.floor((LAUNCH - Date.now()) / 1000);
    if (left <= 0) {
      document.body.classList.add("is-open");
      days.textContent = "";
      days.hidden = true;
      label.textContent = "Early access is open.";
      clock.textContent = "Leave your email to request an invite.";
      $("[data-target]").hidden = true;
      $(".promise").textContent = "Northpeak tracks the daily product metrics small teams check each morning.";
      paint(1);
      clearInterval(timer);
      return;
    }
    const d = Math.floor(left / 86400);
    const h = Math.floor((left % 86400) / 3600);
    // On the last day the big number counts hours, and on launch day the words take over.
    const today = d === 0 && new Date().toISOString().slice(0, 10) === LAUNCH.toISOString().slice(0, 10);
    document.body.classList.toggle("is-today", today);
    days.hidden = today;
    days.textContent = d || h;
    label.textContent = today ? "Launching today" : unit(d || h, d ? "day" : "hour").replace(/^\d+ /, "") + " until launch";
    clock.textContent = [
      ...(d || today ? [unit(h, "hour")] : []),
      unit(Math.floor((left % 3600) / 60), "minute"),
      unit(left % 60, "second"),
    ].join(" ");
  }
  const timer = setInterval(tick, 1000);
  tick();
  $("[data-year]").textContent = new Date().getFullYear();

  /* ---- Signup --------------------------------------------------------- */
  const STORE_KEY = "northpeak.saved";
  const form = $("#signup-form");
  const input = $("#email");
  const message = $("#form-msg");
  const showSaved = (email) => {
    form.hidden = true;
    $("#success").hidden = false;
    $("#success-sub").textContent = email + " is on the Northpeak early access list.";
  };
  // Someone who already signed up sees the confirmation again.
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (saved && saved.email) showSaved(saved.email);
  } catch { /* Storage can be blocked. The form then shows again. */ }

  input.addEventListener("input", () => {
    input.removeAttribute("aria-invalid");
    message.textContent = "";
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      input.setAttribute("aria-invalid", "true");
      message.textContent = email ? "Enter a valid email address." : "Enter an email address to request early access.";
      input.focus();
      return;
    }
    if (!(await saveReply(form, { email }))) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ email }));
    } catch { /* See above. */ }
    showSaved(email);
  });
})();

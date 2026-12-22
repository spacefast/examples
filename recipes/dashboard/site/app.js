/* Brightside Coffee wall dashboard.
 *
 * One metric fills the screen with its history behind it. The buttons under it
 * put another metric on the wall. Tables below cover products, channels, email.
 *
 * To use real data, replace buildHistory() and takeOrders() with calls to your
 * store and analytics API. Everything else only draws what is in `history`.
 */

const CONFIG = {
  locale: "en-US",
  currency: "USD",
  monthlyTarget: 185000,
  refreshMs: 8000,
};

const $ = (id) => document.getElementById(id);
const intl = (options) => new Intl.NumberFormat(CONFIG.locale, options);
const whole = intl({ maximumFractionDigits: 0 });
const cash = intl({ style: "currency", currency: CONFIG.currency, maximumFractionDigits: 0 });
const cents = intl({ style: "currency", currency: CONFIG.currency });
const shortCash = intl({ style: "currency", currency: CONFIG.currency, notation: "compact" });
const day = (date) => date.toLocaleDateString(CONFIG.locale, { month: "short", day: "numeric" });
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------------------------- data model ---------------------------- */

// Same numbers all day long, new ones tomorrow.
let today, seed, history, now;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const SOURCES = [
  { name: "Organic search", share: 0.41, color: "#0b4a50" },
  { name: "Paid", share: 0.23, color: "#2f7d80" },
  { name: "Email", share: 0.16, color: "#5fa5a3" },
  { name: "Social", share: 0.12, color: "#93c8c4" },
  { name: "Direct", share: 0.08, color: "#c3dfdc" },
];

const PRODUCTS = [
  { name: "Solstice Blend", tag: "Medium, whole bean 12 oz", units: 412, price: 21 },
  { name: "Midnight Espresso", tag: "Dark, whole bean 12 oz", units: 356, price: 22 },
  { name: "Ethiopia Yirgacheffe", tag: "Single origin, 12 oz", units: 268, price: 26 },
  { name: "Cold Brew Concentrate", tag: "1L bottle, 2-pack", units: 244, price: 28 },
  { name: "Decaf Sunset", tag: "Swiss water, 12 oz", units: 173, price: 21 },
];

const CHANNELS = [
  { name: "Email & SMS", spend: 1900, roas: 4.8 },
  { name: "Meta Ads", spend: 14200, roas: 2.9 },
  { name: "Google Search", spend: 9800, roas: 4.1 },
  { name: "Influencer / UGC", spend: 6100, roas: 1.6 },
  { name: "Organic Social", spend: 1200, roas: 5.5 },
];
const LOW_ROAS = 2;

const email = { total: 24863, daily: [] };

// 31 days so the month to date is always complete. Weekends dip, two campaigns spike.
function buildHistory() {
  return Array.from({ length: 31 }, (_, i) => {
    const ago = 30 - i;
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ago);
    const weekend = [0, 6].includes(date.getDay()) ? 0.82 : 1;
    const campaign = ago === 11 || ago === 4 ? 1.34 : 1;
    const revenue = Math.round(5200 * weekend * campaign * (1 + i * 0.012) * (0.86 + random() * 0.3));
    const orders = Math.round(revenue / (38 + random() * 6));
    return { date, revenue, orders, sessions: Math.round(orders / (0.03 + random() * 0.006)) };
  });
}

function startDay() {
  today = new Date();
  seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  email.daily = Array.from({ length: 14 }, () => 18 + Math.round(random() * 26));
  history = buildHistory();
  now = history.at(-1);
}
const dayIsOver = () => new Date().toDateString() !== today.toDateString();

// Between refreshes a few more people visit and some of them buy.
function takeOrders() {
  const count = Math.floor(random() * 4);
  for (let i = 0; i < count; i++) {
    const product = PRODUCTS[Math.floor(random() * PRODUCTS.length)];
    const quantity = random() < 0.6 ? 2 : 1;
    product.units += quantity;
    now.revenue += product.price * quantity;
  }
  now.orders += count;
  now.sessions += count * 28 + Math.round(random() * 20);
  if (random() < 0.4) {
    email.daily[13] += 1;
    email.total += 1;
  }
}

const recent = (value) => history.slice(1).map((d) => ({ date: d.date, value: value(d) }));

const METRICS = [
  { id: "revenue", name: "Revenue today", format: cash.format, series: () => recent((d) => d.revenue), chart: "bars" },
  {
    id: "month",
    name: "Revenue this month",
    format: cash.format,
    chart: "month",
    series() {
      let sum = 0;
      return history
        .filter((d) => d.date.getMonth() === today.getMonth() && d.date.getFullYear() === today.getFullYear())
        .map((d) => ({ date: d.date, value: (sum += d.revenue) }));
    },
  },
  { id: "orders", name: "Orders today", format: whole.format, series: () => recent((d) => d.orders), chart: "bars" },
  { id: "aov", name: "Average order", format: cents.format, series: () => recent((d) => d.revenue / d.orders), chart: "line" },
  { id: "conversion", name: "Conversion rate", format: (v) => v.toFixed(2) + "%", series: () => recent((d) => (d.orders / d.sessions) * 100), chart: "line" },
];

function change(metric, points) {
  if (metric.chart === "month") {
    const percent = Math.round((points.at(-1).value / CONFIG.monthlyTarget) * 100);
    return { text: `${percent}% of ${shortCash.format(CONFIG.monthlyTarget)} goal`, down: false };
  }
  const percent = (points.at(-1).value / points.at(-2).value - 1) * 100;
  return { text: `${percent < 0 ? "−" : "+"}${Math.abs(percent).toFixed(1)}% vs yesterday`, down: percent <= -0.05 };
}

/* ------------------------------ wall ------------------------------ */

let shown = METRICS.find((m) => m.id === new URLSearchParams(location.search).get("metric")) ?? METRICS[0];

function setNumber(el, to, format) {
  const from = Number(el.dataset.value);
  el.dataset.value = to;
  cancelAnimationFrame(el.frame);
  if (calm.matches || !from || from === to) {
    el.textContent = format(to);
    return;
  }
  const start = performance.now();
  const step = (t) => {
    const p = Math.min(1, Math.max(0, (t - start) / 600));
    el.textContent = format(from + (to - from) * (1 - (1 - p) ** 3));
    if (p < 1) el.frame = requestAnimationFrame(step);
  };
  el.frame = requestAnimationFrame(step);
}

// Make the figure as wide as the screen, unless the screen is too short for that.
function fitNumber() {
  const el = $("wall-number");
  const wall = el.parentElement;
  const style = getComputedStyle(el);
  const room = wall.clientWidth - parseFloat(style.paddingLeft) * 2;
  const text = document.createRange();
  text.selectNodeContents(el);
  const width = text.getBoundingClientRect().width / parseFloat(style.fontSize);
  const tall = innerWidth > 640 ? wall.clientHeight * 0.8 : 400;
  el.style.fontSize = Math.min(room / width, tall) + "px";
}

function renderWall() {
  const points = shown.series();
  const last = points.at(-1).value;
  const delta = change(shown, points);
  $("wall-name").textContent = shown.name;
  $("wall-delta").textContent = delta.text;
  $("wall-delta").classList.toggle("is-down", delta.down);
  setNumber($("wall-number"), last, shown.format);
  fitNumber();
  drawWallChart(points);
}

function drawWallChart(points) {
  const svg = $("wall-chart");
  const { clientWidth: w, clientHeight: h } = svg;
  if (!w || !h) return;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  const month = shown.chart === "month";
  const slots = month ? new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate() : points.length;
  const values = points.map((p) => p.value);
  const top = month ? Math.max(CONFIG.monthlyTarget, ...values) * 1.06 : Math.max(...values);
  const slot = w / slots;
  const gap = Math.max(2, slot * 0.12);
  let marks = "";
  if (shown.chart === "line") {
    const low = Math.min(...values);
    const y = (v) => h - 24 - ((v - low) / (top - low || 1)) * (h - 48);
    const path = values.map((v, i) => `${i ? "L" : "M"}${(i + 0.5) * slot} ${y(v)}`).join("");
    marks =
      `<path d="${path}L${w} ${y(values.at(-1))}V${h}H0V${y(values[0])}Z" fill="var(--teal-pale)"/>` +
      `<circle cx="${(values.length - 0.5) * slot}" cy="${y(values.at(-1))}" r="${Math.max(5, slot * 0.2)}" fill="var(--teal)"/>`;
  } else {
    marks = values
      .map((v, i) => {
        const height = (v / top) * h;
        const fill = i === values.length - 1 ? "var(--teal-mid)" : "var(--teal-pale)";
        return `<rect x="${i * slot + gap / 2}" y="${h - height}" width="${slot - gap}" height="${height}" fill="${fill}"/>`;
      })
      .join("");
    if (month) {
      const y = h - (CONFIG.monthlyTarget / top) * h;
      marks += `<line x1="0" x2="${w}" y1="${y}" y2="${y}" stroke="var(--teal)" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/>`;
    } else {
      const average = values.map((_, i) => {
        const week = values.slice(Math.max(0, i - 6), i + 1);
        return week.reduce((a, b) => a + b, 0) / week.length;
      });
      const line = average.map((v, i) => `${i ? "L" : "M"}${(i + 0.5) * slot} ${h - (v / top) * h}`).join("");
      marks += `<path d="${line}" fill="none" stroke="#fff" stroke-width="5"/><path d="${line}" fill="none" stroke="var(--teal)" stroke-width="2"/>`;
    }
  }
  svg.innerHTML = marks;
  const label = month
    ? `Running total for the month against a goal of ${cash.format(CONFIG.monthlyTarget)}.`
    : `Last 30 days, from ${shown.format(Math.min(...values))} to ${shown.format(top)}.`;
  svg.setAttribute("aria-label", `${shown.name}. ${label}`);
  const middle = month ? "Dotted line: goal" : shown.chart === "bars" ? "Line: 7-day average" : "Last 30 days";
  const end = month ? day(new Date(today.getFullYear(), today.getMonth(), slots)) : "Today";
  $("wall-axis").replaceChildren(
    ...[day(points[0].date), middle, end].map((text) => Object.assign(document.createElement("span"), { textContent: text })),
  );
  svg.onpointermove = (event) => {
    const i = Math.floor((event.offsetX / w) * slots);
    const tip = $("wall-tip");
    tip.hidden = !points[i];
    if (!points[i]) return;
    tip.textContent = `${day(points[i].date)}: ${shown.format(points[i].value)}`;
    const half = tip.offsetWidth / 2 + 8;
    tip.style.left = Math.min(w - half, Math.max(half, (i + 0.5) * slot)) + "px";
  };
  svg.onpointerleave = () => ($("wall-tip").hidden = true);
}

function buildMetricButtons() {
  for (const metric of METRICS) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.metric = metric.id;
    button.innerHTML = `<span>${metric.name}</span><strong></strong><span></span>`;
    button.addEventListener("click", () => {
      shown = metric;
      $("wall-number").dataset.value = "";
      $("wall-tip").hidden = true;
      const url = new URL(location);
      url.searchParams.set("metric", metric.id);
      window.history.replaceState(null, "", url);
      renderMetricButtons();
      renderWall();
    });
    $("metrics").append(button);
  }
}

function renderMetricButtons() {
  for (const button of $("metrics").children) {
    const metric = METRICS.find((m) => m.id === button.dataset.metric);
    const points = metric.series();
    const delta = change(metric, points);
    const [, value, note] = button.children;
    setNumber(value, points.at(-1).value, metric.format);
    note.textContent = delta.text;
    note.classList.toggle("is-down", delta.down);
    button.setAttribute("aria-pressed", String(metric === shown));
  }
}

/* ----------------------------- detail ----------------------------- */

function renderDetail() {
  $("traffic-total").textContent = whole.format(now.sessions);
  $("split").innerHTML = SOURCES.map((s) => `<i style="flex:${s.share};--c:${s.color}"></i>`).join("");
  $("split-key").innerHTML = SOURCES.map(
    (s) =>
      `<li style="--w:${s.share * 100}%;--c:${s.color}"><b>${Math.round(s.share * 100)}%</b><span>${s.name}</span> <span>${whole.format(now.sessions * s.share)}</span></li>`,
  ).join("");

  $("products-body").innerHTML = [...PRODUCTS]
    .sort((a, b) => b.units * b.price - a.units * a.price)
    .map((p) => `<tr><td>${p.name}<small>${p.tag}</small></td><td>${whole.format(p.units)}</td><td>${cash.format(p.units * p.price)}</td></tr>`)
    .join("");

  $("channels-body").innerHTML = [...CHANNELS]
    .sort((a, b) => b.roas - a.roas)
    .map(
      (c) =>
        `<tr><td>${c.name}</td><td>${cash.format(c.spend)}</td><td>${cash.format(c.spend * c.roas)}</td><td class="${c.roas < LOW_ROAS ? "is-down" : ""}">${c.roas.toFixed(1)}×</td></tr>`,
    )
    .join("");

  $("email-total").textContent = whole.format(email.total);
  $("email-new").textContent = whole.format(email.daily[13]);
  const max = Math.max(...email.daily);
  $("email-chart").innerHTML = email.daily
    .map((n, i) => `<rect x="${i * 20 + 1}" y="${90 - (n / max) * 90}" width="18" height="${(n / max) * 90}" fill="var(${i === 13 ? "--teal" : "--teal-mid"})"/>`)
    .join("");
}

/* -------------------------- clock, refresh -------------------------- */

let refreshedAt = Date.now();

function tick() {
  if (dayIsOver() && navigator.onLine) return refresh();
  const date = new Date();
  $("clock-date").textContent = date.toLocaleDateString(CONFIG.locale, { weekday: "long", month: "long", day: "numeric" });
  $("clock-time").textContent = date.toLocaleTimeString(CONFIG.locale, { hour: "numeric", minute: "2-digit" });

  const seconds = Math.round((Date.now() - refreshedAt) / 1000);
  const age = seconds < 10 ? "just now" : seconds < 60 ? `${seconds}s ago` : `${Math.floor(seconds / 60)}m ago`;
  const text = navigator.onLine ? `Last updated ${age}` : `Reconnecting. Last updated ${age}`;
  const el = $("updated");
  if (el.textContent !== text) el.textContent = text;
  el.classList.toggle("is-stale", !navigator.onLine || seconds > 60);
}

function refresh() {
  if (!navigator.onLine) return;
  if (dayIsOver()) startDay();
  takeOrders();
  refreshedAt = Date.now();
  renderMetricButtons();
  renderWall();
  renderDetail();
  tick();
}

startDay();
buildMetricButtons();
renderMetricButtons();
renderWall();
renderDetail();
tick();
setInterval(tick, 1000);
setInterval(refresh, CONFIG.refreshMs);
addEventListener("online", refresh);
addEventListener("offline", tick);
addEventListener("resize", renderWall);
document.fonts?.ready.then(renderWall);

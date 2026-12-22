/* Beacon ROI calculator: one model feeds the sentence, the sum, the charts and the form. */
(function () {
  "use strict";

  /* ---- The model ------------------------------------------------------- */
  const DEFLECTION = 0.42; // share of tickets Beacon resolves on its own
  const PRICE_PER_SEAT = 49; // dollars per agent per month
  const MIN_PER_TICKET = 9; // agent minutes saved per resolved ticket

  const INPUTS = {
    team: { start: 8, min: 1, max: 120 },
    spend: { start: 32000, min: 0, max: 400000, money: true },
    tickets: { start: 4200, min: 0, max: 100000 },
  };

  function compute({ team, spend, tickets }) {
    const resolved = tickets * DEFLECTION;
    const costPerTicket = tickets > 0 ? spend / tickets : 0;
    const gross = resolved * costPerTicket;
    const fee = team * PRICE_PER_SEAT;
    // Whole dollars, so every line adds up. Below zero is a loss. Under a dollar, count in
    // cents, so a small loss never reads as breaking even.
    const unit = Math.round(gross - fee) ? usd : cents;
    const net = unit === usd ? Math.round(gross - fee) : Math.round((gross - fee) * 100) / 100 || 0;
    return {
      team, spend, tickets, resolved, costPerTicket, gross, fee, net,
      money: net ? unit : usd,
      annual: net * 12,
      hours: (resolved * MIN_PER_TICKET) / 60,
      newCost: spend - net,
      multiple: gross / fee,
      // Days until the savings cover one month of Beacon. A loss never does.
      payback: net >= 0 ? Math.max(1, Math.round(fee / (gross / 30))) : null,
    };
  }

  /* ---- Helpers --------------------------------------------------------- */
  const $ = (id) => document.getElementById(id);
  const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const num = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
  const clamp = (v, { min, max }) => Math.min(max, Math.max(min, v));
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const node = (tag, text, className) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (className) n.className = className;
    return n;
  };
  const paybackText = (days) => {
    if (days === null) return "N/A";
    if (days < 14) return days + (days === 1 ? " day" : " days");
    const weeks = Math.round(days / 7);
    return num.format(weeks) + (weeks === 1 ? " week" : " weeks");
  };

  // Count to a new value. A newer change takes over from wherever this one got to.
  const showing = new Map();
  function count(id, to, format) {
    const el = $(id);
    const from = showing.get(id)?.value ?? to;
    const run = { value: from };
    showing.set(id, run);
    const start = performance.now();
    const step = (now) => {
      if (showing.get(id) !== run) return;
      const t = still.matches || from === to ? 1 : Math.min(1, Math.max(0, (now - start) / 420));
      run.value = t === 1 ? to : from + (to - from) * (1 - Math.pow(1 - t, 3));
      el.textContent = format.format(run.value);
      if (t < 1) requestAnimationFrame(step);
    };
    step(start);
  }

  /* ---- The three inputs, each a field in the sentence and a slider ----- */
  const values = {};
  const text = (key) => (INPUTS[key].money ? usd : num).format(values[key]);
  // Each field is exactly as wide as its number.
  const pen = document.createElement("canvas").getContext("2d");
  const fit = (field) => {
    pen.font = "700 100px Onest, sans-serif";
    const letters = Math.max(1, field.value.length);
    const width = Math.max(0.6, pen.measureText(field.value).width / 100 - letters * 0.045);
    field.style.width = (width + 0.24).toFixed(3) + "em";
  };
  document.fonts.ready.then(() => Object.keys(INPUTS).forEach((key) => fit($(key))));
  function set(key, value, keepText) {
    const field = $(key);
    const range = $(key + "-range");
    values[key] = clamp(Math.round(value) || 0, INPUTS[key]);
    if (!keepText) field.value = text(key);
    fit(field);
    range.value = values[key];
    range.setAttribute("aria-valuetext", text(key));
    const { min, max } = INPUTS[key];
    range.style.setProperty("--fill", (100 * (values[key] - min)) / (max - min) + "%");
  }
  for (const key of Object.keys(INPUTS)) {
    const field = $(key);
    field.addEventListener("input", () => {
      set(key, Number(field.value.replace(/[^\d.]/g, "")), true);
      render();
    });
    field.addEventListener("focus", () => field.select());
    field.addEventListener("blur", () => set(key, values[key]));
    $(key + "-range").addEventListener("input", (e) => {
      set(key, Number(e.target.value));
      render();
    });
  }
  const defaults = () => {
    for (const key of Object.keys(INPUTS)) set(key, INPUTS[key].start);
    render();
  };
  $("reset-btn").addEventListener("click", defaults);
  $("calc-form").addEventListener("submit", (e) => {
    e.preventDefault();
    document.activeElement.blur();
  });

  /* ---- Everything that follows from them -------------------------------- */
  let speak;
  function render() {
    const r = compute(values);
    const saves = r.net > 0;
    const no = "At " + num.format(r.tickets) + " tickets/month and " + usd.format(r.spend) + "/month in spend, Beacon's " +
      usd.format(r.fee) + "/month fee " + (r.net < 0 ? "exceeds estimated savings by " + r.money.format(-r.annual) + " a year." : "equals estimated savings.");

    $("r-yes").hidden = !saves;
    $("r-lead").textContent = saves ? ", Beacon saves an estimated" : ".";
    $("r-no").hidden = saves;
    $("r-no").textContent = no;
    $("r-annual").style.setProperty("--chars", Math.max(8, r.money.format(r.annual).length));
    count("r-annual", r.annual, r.money);
    $("r-cost").textContent = usd.format(r.fee);
    count("r-monthly", r.net, r.money);
    count("r-hours", r.hours, num);
    $("r-payback").textContent = paybackText(r.payback);
    $("r-roi").textContent = r.multiple >= 10 ? num.format(r.multiple) + "×" : r.multiple >= 1 ? r.multiple.toFixed(1) + "×" : Math.round(r.multiple * 100) + "%";

    const lines = {
      resolved: [num.format(r.tickets) + " tickets × 42%", num.format(r.resolved)],
      each: r.tickets ? [usd.format(r.spend) + " ÷ " + num.format(r.tickets) + " tickets", cents.format(r.costPerTicket)] : ["No tickets", "N/A"],
      gross: [r.tickets ? "42% of " + usd.format(r.spend) : "No tickets to resolve", r.money.format(r.gross)],
      fee: [r.team + (r.team === 1 ? " agent" : " agents") + " × " + usd.format(PRICE_PER_SEAT), r.money.format(-r.fee)],
    };
    for (const [key, [how, value]] of Object.entries(lines)) {
      $("w-" + key).textContent = how;
      $("v-" + key).textContent = value;
    }
    $("v-net").textContent = r.money.format(r.net);
    $("v-year").textContent = r.money.format(r.annual);
    $("lead-summary").textContent = r.money.format(r.annual) + " / year";
    drawCost(r);
    drawMonths(r);

    clearTimeout(speak);
    speak = setTimeout(() => {
      $("r-live").textContent = saves
        ? "Beacon saves an estimated " + r.money.format(r.annual) + " a year after its " + usd.format(r.fee) + "/month subscription."
        : no;
    }, 900);
  }

  /* ---- Charts ----------------------------------------------------------- */
  const bars = ["Today", "With Beacon"].map((name, i) => {
    const row = node("div", undefined, i ? "new" : "");
    const line = node("p");
    const value = node("b");
    const bar = node("i");
    line.append(node("span", name), value);
    row.append(line, bar);
    $("bar-chart").append(row);
    return { name, value, bar };
  });
  function drawCost(r) {
    const costs = [r.spend, r.newCost];
    const top = Math.max(...costs, 1);
    bars.forEach(({ value, bar }, i) => {
      value.textContent = r.money.format(costs[i]);
      bar.style.setProperty("--size", (100 * costs[i]) / top + "%");
    });
    $("bar-chart").setAttribute("aria-label", bars.map((b, i) => b.name + ": " + r.money.format(costs[i]) + " a month").join(". "));
  }

  const months = Array.from({ length: 12 }, (_, i) => {
    const month = node("div");
    const label = i === 11 ? node("b") : null;
    if (label) month.append(label);
    month.append(node("i"), node("span", String(i + 1)));
    month.style.setProperty("--size", 0);
    $("area-chart").append(month);
    return { month, label };
  });
  function drawMonths(r) {
    $("area-chart").classList.toggle("loss", r.net < 0);
    months.forEach(({ month, label }, i) => {
      month.style.setProperty("--size", r.net ? (i + 1) / 12 : 0);
      if (label) label.textContent = r.money.format(r.annual);
    });
    $("area-chart").setAttribute("aria-label", "Month 1: " + r.money.format(r.net) + ". " + r.money.format(r.annual) + " by month 12.");
  }

  /* ---- Lead form -------------------------------------------------------- */
  const form = $("lead-form");
  const name = $("lead-name");
  const email = $("lead-email");
  const checks = [
    [name, $("name-error"), (v) => v !== ""],
    [email, $("email-error"), (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)],
  ];
  const mark = (input, error, ok) => {
    error.hidden = ok;
    if (ok) input.removeAttribute("aria-invalid");
    else input.setAttribute("aria-invalid", "true");
  };
  checks.forEach(([input, error]) => input.addEventListener("input", () => mark(input, error, true)));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const wrong = checks.filter(([input, error, valid]) => {
      const ok = valid(input.value.trim());
      mark(input, error, ok);
      return !ok;
    });
    if (wrong.length) return wrong[0][0].focus();

    const savings = $("lead-summary").textContent;
    const reply = { name: name.value.trim(), email: email.value.trim(), company: $("lead-company").value.trim(), savings };
    if (!(await saveReply(form, reply))) return;
    $("success-line").textContent = "Saved your estimate of " + savings + " for " + reply.name + " (" + reply.email + ").";
    form.hidden = true;
    $("lead-success").hidden = false;
    $("lead-success").focus({ preventScroll: true });
  });
  $("lead-reset").addEventListener("click", () => {
    form.reset();
    form.hidden = false;
    $("lead-success").hidden = true;
    defaults();
    $("calculator").scrollIntoView();
    $("team").focus({ preventScroll: true });
  });

  $("year").textContent = new Date().getFullYear();
  defaults();
})();

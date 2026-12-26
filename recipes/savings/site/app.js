/* Milestone: savings goal calculator.
 *
 * Deposits land at the end of each month and interest compounds monthly.
 * The jar shows the balance at the target month. Dragging its level picks a
 * monthly amount; until someone does, the amount is the one the goal needs.
 * Inputs stay in localStorage and go nowhere else.
 */
(() => {
  const STORAGE_KEY = "milestone.plan.v1";
  const CHART_MONTHS = 80 * 12;
  const DATED_MONTHS = 1000 * 12; // later than this gets no date
  const LOCALES = { USD: "en-US", EUR: "de-DE", GBP: "en-GB", CAD: "en-CA", AUD: "en-AU", INR: "en-IN" };
  const $ = (id) => document.getElementById(id);

  /* ---------------------------- finance ---------------------------- */

  const futureValue = (start, monthly, rate, n) => {
    if (rate === 0) return start + monthly * n;
    const gain = Math.expm1(n * Math.log1p(rate));
    return start * (1 + gain) + monthly * (gain / rate);
  };

  const requiredMonthly = (goal, start, rate, n) => {
    if (rate === 0) return (goal - start) / n;
    const gain = Math.expm1(n * Math.log1p(rate));
    return (goal - start * (1 + gain)) / (gain / rate);
  };

  const monthsToReach = (goal, start, monthly, rate) => {
    if (start >= goal) return 0;
    if (rate === 0) return monthly > 0 ? Math.ceil((goal - start) / monthly - 1e-9) : Infinity;
    const gain = ((goal - start) * rate) / (start * rate + monthly);
    return Math.ceil(Math.log1p(gain) / Math.log1p(rate) - 1e-9);
  };

  /* ----------------------------- state ----------------------------- */

  const defaults = () => ({
    goalName: "House down payment",
    target: 20000,
    start: 3500,
    targetDate: monthValue(36),
    annualRate: 4.5,
    currency: "USD",
    monthly: null, // null follows the amount the goal needs
  });

  const monthAt = (n) => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth() + n, 1);
  };
  const monthValue = (n) => {
    const d = monthAt(n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  };
  const monthsUntil = (value) => {
    const today = new Date();
    const [year, month] = value.split("-").map(Number);
    return (year - today.getFullYear()) * 12 + month - 1 - today.getMonth();
  };
  const longMonth = (n) => monthAt(n).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const shortMonth = (n) => monthAt(n).toLocaleDateString("en-US", { month: "short", year: "numeric" });
  const when = (n) => (n > DATED_MONTHS ? "in more than 1,000 years" : `by ${longMonth(n)}`);
  const plural = (n, word) => `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;
  const span = (n) => (n < 12 ? plural(n, "month") : plural(Math.floor(n / 12), "year") + (n % 12 ? ` ${plural(n % 12, "month")}` : ""));

  let state = defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === "object") {
      state = { ...state, ...saved };
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(state.targetDate) || monthsUntil(state.targetDate) > 611) state.targetDate = monthValue(36);
      if (!Object.hasOwn(LOCALES, state.currency)) state.currency = "USD";
      if (typeof state.goalName !== "string" || state.goalName === "your goal") state.goalName = "";
    }
  } catch {
    /* storage is unavailable or unreadable, so start fresh */
  }

  const money = (n, digits = 0) =>
    new Intl.NumberFormat(LOCALES[state.currency], { style: "currency", currency: state.currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
  const amount = (n) => money(n, Number.isInteger(n) ? 0 : 2);
  const compact = (n) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: state.currency, currencyDisplay: "narrowSymbol", notation: "compact", maximumFractionDigits: 1 }).format(n);
  // Accept either decimal separator and the selected currency's grouping.
  function parse(entered) {
    const text = entered.trim();
    if (!text) return 0;
    if (!/\d/.test(text)) return null;
    const [, whole, cents] = text.match(/^(.*)[.,](\d{0,2})$/) ?? [];
    const units = whole ?? text;
    const grouped = state.currency === "EUR" ? /^\d{1,3}(?:\.\d{3})+$/
      : state.currency === "INR" ? /^\d{1,2}(?:,\d{2})*,\d{3}$/
      : /^\d{1,3}(?:,\d{3})+$/;
    if (!/^\d*$/.test(units) && !grouped.test(units)) return null;
    const value = Number(units.replace(/[.,]/g, "") + "." + (cents || "0"));
    return value <= 1e9 ? value : null;
  }
  const group = (n) => n.toLocaleString(LOCALES[state.currency], { maximumFractionDigits: 2 });
  const name = () => state.goalName.trim() || "your goal";

  let heldTop = null; // the ruler stays still during a drag

  function plan() {
    const { target, start } = state;
    const rate = state.annualRate / 1200;
    const n = monthsUntil(state.targetDate);
    const needed = Math.max(0, Math.ceil(requiredMonthly(target, start, rate, n) - 1e-6));
    const monthly = state.monthly ?? needed;
    const balance = futureValue(start, monthly, rate, n);
    // The ruler makes room for the money, never the other way round.
    const top = heldTop ?? Math.max((futureValue(start, needed, rate, n) || 1) * 1.22, balance * 1.1);
    const most = Math.max(monthly + 1, Math.floor(requiredMonthly(top, start, rate, n)));
    const reached = monthsToReach(target, start, monthly, rate);
    const contributed = monthly * n;
    return { target, start, rate, n, needed, top, most, monthly, balance, reached, contributed, interest: Math.max(0, balance - start - contributed) };
  }

  /* ------------------------------ jar ------------------------------ */

  let jar = { top: 0, bottom: 1 };

  // Engraved wave lines, like the ones printed on banknotes.
  const engraving = (id, color, line) => {
    const waves = [0, 5, 10, 15, 20, 25]
      .map((dy) => `<path d="M-20 ${dy}q10 -9 20 0t20 0t20 0t20 0" fill="none" stroke="${line}" stroke-width="1"/><path d="M-20 ${dy}q10 9 20 0t20 0t20 0t20 0" fill="none" stroke="${line}" stroke-width="1"/>`)
      .join("");
    return `<pattern id="${id}" width="40" height="30" patternUnits="userSpaceOnUse"><rect width="40" height="30" fill="${color}"/>${waves}</pattern>`;
  };

  function drawJar(p) {
    const stage = $("stage");
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h) return;
    const small = w < 560;
    const left = small ? 70 : 82;
    const right = Math.round(w * (small ? 0.61 : 0.62));
    const lid = small ? 24 : 32;
    const neck = lid + (small ? 14 : 18);
    const shoulder = neck + (small ? 34 : 48);
    const bottom = h - 5;
    const inset = small ? 16 : 26;
    jar = { top: shoulder - 4, bottom };
    const y = (v) => bottom - (v / p.top) * (bottom - jar.top);
    const glass = `M${left + inset} ${lid}V${neck}C${left + inset} ${neck + 18} ${left} ${shoulder - 14} ${left} ${shoulder + 14}V${bottom - 26}q0 26 26 26H${right - 26}q26 0 26 -26V${shoulder + 14}C${right} ${shoulder - 14} ${right - inset} ${neck + 18} ${right - inset} ${neck}V${lid}Z`;

    const layers = [
      ["url(#dark)", p.start, "Starting balance"],
      ["url(#green)", p.contributed, "Contributions"],
      ["url(#pink)", p.interest, "Interest"],
    ];
    let level = 0;
    let fill = "";
    let labels = "";
    for (const [paint, amount, label] of layers) {
      const high = y(level + amount);
      const tall = Math.max(0, y(level) - high);
      fill += `<rect class="money" x="${left}" width="${right - left}" y="${high}" height="${tall + 1}" fill="${paint}"/>`;
      const roomy = right - left > 220;
      if (tall > (roomy ? 50 : 42) && right - left > 125) {
        const mid = high + tall / 2;
        labels += `<text class="in-money" x="${left + (roomy ? 18 : 12)}" y="${mid - 3}">${roomy ? label : label.replace(" balance", "")}</text><text class="in-money" x="${left + (roomy ? 18 : 12)}" y="${mid + 17}">${money(amount)}</text>`;
      } else if (tall > 25 && roomy) {
        labels += `<text class="in-money" x="${left + 18}" y="${high + tall / 2 + 5}">${label} ${money(amount)}</text>`;
      }
      level += amount;
    }

    const step = niceStep(p.top / (small ? 3 : 5));
    const goalY = y(p.target);
    const goalLabel = Math.min(goalY, h - 20); // a tiny goal still fits above the edge
    let ruler = "";
    for (let v = 0; v <= p.top + 1; v += step / 5) {
      const major = Math.round(v / (step / 5)) % 5 === 0;
      const ty = y(v);
      if (ty < jar.top - 1) break;
      ruler += `<path d="M${left - (major ? 20 : 13)} ${ty}h${major ? 14 : 7}" stroke="var(--ink)" stroke-width="${major ? 2 : 1}"/>`;
      if (major && Math.abs(ty - goalLabel) > 24) ruler += `<text x="${left - 25}" y="${Math.min(ty + 5, h - 2)}" text-anchor="end">${compact(v)}</text>`;
    }
    if (p.target > 0) {
      ruler += `<path d="M${left - 20} ${goalY}H${right}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="3 5"/><text class="goal-text" x="${left - 25}" y="${goalLabel - 1}" text-anchor="end">Goal</text><text class="goal-text" x="${left - 25}" y="${goalLabel + 15}" text-anchor="end">${compact(p.target)}</text>`;
    }

    $("jarArt").setAttribute("viewBox", `0 0 ${w} ${h}`);
    $("jarArt").innerHTML =
      `<defs>${engraving("dark", "#12402f", "#2d5f4b")}${engraving("green", "#1f7a52", "#3f9670")}${engraving("pink", "#b82c58", "#d25f83")}<clipPath id="glass"><path d="${glass}"/></clipPath></defs>` +
      `<path d="${glass}" fill="#fff"/><g clip-path="url(#glass)">${fill}</g>${labels}` +
      `<path d="M${right - 17} ${shoulder + 26}V${bottom - 40}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.5"/>` +
      `<path d="${glass}" fill="none" stroke="var(--ink)" stroke-width="3"/>` +
      `<rect x="${left + inset - 7}" y="2" width="${right - left - inset * 2 + 14}" height="${lid}" rx="4" fill="var(--ink)"/>` +
      `<path d="${Array.from({ length: Math.floor((right - left - inset * 2) / 9) }, (_, i) => `M${left + inset + 3 + i * 9} 9v${lid - 14}`).join("")}" stroke="#2d5f4b" stroke-width="2"/>${ruler}`;

    const levelY = y(p.balance);
    const handle = $("handle");
    handle.style.cssText = `left:${left}px;width:${right - left + 26}px;top:${levelY}px`;
    const input = $("level");
    input.max = String(p.most);
    input.value = String(p.monthly);
    input.setAttribute("aria-valuetext", sentence(p));

    const tag = $("tag");
    const room = w - right - 34;
    tag.style.width = room + "px";
    const text = money(p.monthly);
    $("perMonth").textContent = text;
    $("perMonth").style.fontSize = Math.min(small ? 60 : 104, room / (text.length * 0.6)) + "px";
    tag.style.left = right + 34 + "px";
    tag.style.top = Math.min(h - tag.offsetHeight / 2, Math.max(tag.offsetHeight / 2, levelY)) + "px";
  }

  function niceStep(rough) {
    const size = 10 ** Math.floor(Math.log10(Math.max(rough, 1e-6)));
    return (rough / size >= 5 ? 5 : rough / size >= 2 ? 2 : 1) * size;
  }

  // Letting go near the goal line, or near the needed amount, snaps to the plan.
  function pull(clientY) {
    const p = plan();
    const box = $("stage").getBoundingClientRect();
    const share = Math.min(1, Math.max(0, (jar.bottom - (clientY - box.top)) / (jar.bottom - jar.top)));
    const wanted = share * p.top;
    const near = Math.abs(wanted - p.target) < p.top * 0.012;
    const amount = Math.max(0, Math.min(Math.round(requiredMonthly(wanted, p.start, p.rate, p.n)), Math.floor(requiredMonthly(p.top, p.start, p.rate, p.n))));
    state.monthly = near ? null : amount;
    $("dragHint").hidden = true;
    render();
  }

  $("handle").addEventListener("pointerdown", (event) => {
    event.preventDefault();
    $("handle").setPointerCapture(event.pointerId);
    heldTop = plan().top;
    $("level").focus({ focusVisible: false });
  });
  $("handle").addEventListener("pointermove", (event) => {
    if ($("handle").hasPointerCapture(event.pointerId)) pull(event.clientY);
  });
  $("handle").addEventListener("lostpointercapture", () => {
    heldTop = null;
    render();
  });
  $("jarArt").addEventListener("click", (event) => pull(event.clientY));
  const setMonthly = (amount) => {
    state.monthly = amount;
    $("dragHint").hidden = true;
    render();
  };
  $("level").addEventListener("input", (event) => setMonthly(Number(event.target.value)));
  // Arrow keys move by a round amount from wherever the plan is, so up then down comes back.
  $("level").addEventListener("keydown", (event) => {
    const way = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key];
    if (!way) return;
    event.preventDefault();
    const { target, n, monthly, most } = plan();
    setMonthly(Math.min(most, Math.max(0, monthly + way * Math.max(1, niceStep(target / n / 150)))));
  });

  /* ----------------------------- words ----------------------------- */

  function sentence(p) {
    if (p.start >= p.target) return "Your starting balance already meets this goal.";
    if (p.reached === Infinity) return `Saving ${money(p.monthly)} per month does not reach ${amount(p.target)}.`;
    if (p.monthly === 0) return `At ${state.annualRate}%, your current balance grows to ${amount(p.target)} on its own ${when(p.reached)}.`;
    return `Saving ${money(p.monthly)} per month reaches ${amount(p.target)} ${when(p.reached)}.`;
  }

  function renderWords(p) {
    $("sentence").textContent = sentence(p);
    const weekly = (p.monthly * 12) / 52;
    const early = p.n - p.reached;
    const pace = early === 0 ? "" : early > 0 ? `${span(early)} earlier than your target.` : `${span(-early)} later than your target.`;
    const ask = p.monthly > 0 ? `About ${amount(Math.round(weekly * 100) / 100)} a week.` : "";
    const over = p.reached === Infinity ? "Increase the monthly deposit or return rate to reach the target." : `${pace} ${ask} ${money(p.interest)} in estimated interest${early ? " by " + longMonth(p.n) : ""}.`;
    $("detail").textContent = p.start < p.target ? over.trim() : "";
    const notice =
      p.needed > 0 && p.n <= 3 ? "Short timeline. Moving the target month later lowers the monthly deposit."
      : "";
    $("notice").hidden = !notice;
    $("notice").textContent = notice;
    $("matchBtn").hidden = p.monthly === p.needed;
    $("matchBtn").textContent = `Back to ${money(p.needed)} per month`;
  }

  /* --------------------------- over time --------------------------- */

  function renderTime(p) {
    const last = p.reached <= CHART_MONTHS ? Math.max(p.n, p.reached) : p.n;
    $("timeHeading").textContent = state.goalName.trim() || "Balance over time";

    const box = $("chart");
    const w = box.clientWidth;
    if (!w) return;
    const h = Math.min(380, Math.max(230, innerWidth * 0.3));
    const pad = { left: 62, right: 4, top: 26, bottom: 30 };
    const end = futureValue(p.start, p.monthly, p.rate, last);
    const top = Math.max(p.target, end) * 1.05 || 1;
    const x = (m) => pad.left + (m / last) * (w - pad.left - pad.right);
    const y = (v) => pad.top + (1 - v / top) * (h - pad.top - pad.bottom);
    const dots = Math.min(last, 240);
    const every = Array.from({ length: dots + 1 }, (_, i) => Math.round((i / dots) * last));
    const line = (value) => every.map((m, i) => `${i ? "L" : "M"}${x(m).toFixed(1)} ${y(value(m)).toFixed(1)}`).join("");
    const balance = (m) => futureValue(p.start, p.monthly, p.rate, m);
    const saved = (m) => p.start + p.monthly * m;
    const base = `L${x(last)} ${y(0)}L${x(0)} ${y(0)}Z`;

    let axis = "";
    const step = niceStep(top / 4);
    for (let v = 0; v <= top; v += step) {
      axis += `<path d="M${pad.left} ${y(v)}H${w - pad.right}" stroke="var(--rule)"/>`;
      if (Math.abs(y(v) - y(p.target)) > 14) axis += `<text x="${pad.left - 8}" y="${y(v) + 5}" text-anchor="end">${compact(v)}</text>`;
    }
    let dates = `<text x="${x(0)}" y="${h - 6}">${shortMonth(0)}</text><text x="${x(last)}" y="${h - 6}" text-anchor="end">${shortMonth(last)}</text>`;
    const gap = Math.max(1, Math.ceil(100 / (x(12) - x(0)))) * 12;
    for (let m = gap; m < last; m += gap) {
      if (x(m) - x(0) < 120 || x(last) - x(m) < 120) continue;
      dates += `<text x="${x(m)}" y="${h - 6}" text-anchor="middle">${shortMonth(m)}</text>`;
    }

    const label = `Balance grows from ${amount(p.start)} to ${money(end)} by ${longMonth(last)}`;
    box.innerHTML =
      `<svg viewBox="0 0 ${w} ${h}" style="height:${h}px" role="img" aria-label="${label}"><defs>${engraving("cgreen", "#1f7a52", "#3f9670")}${engraving("cpink", "#b82c58", "#d25f83")}</defs>${axis}` +
      `<path d="${line(balance)}${base}" fill="url(#cpink)"/><path d="${line((m) => Math.min(saved(m), balance(m)))}${base}" fill="url(#cgreen)"/>` +
      `<path d="M${pad.left} ${y(p.target)}H${w - pad.right}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="3 5"/>` +
      `<text class="strong" x="${pad.left - 8}" y="${y(p.target) + 5}" text-anchor="end">${compact(p.target)}</text>` +
      `<text class="strong" x="${pad.left + 6}" y="${y(p.target) - 8}">Goal</text>${dates}<path id="cursor" stroke="var(--ink)" stroke-width="2"/></svg>`;

    const caption = (m) => {
      const total = balance(m);
      return `${longMonth(m)}: ${money(total)}, including ${money(Math.max(0, total - saved(m)))} in interest (pink).`;
    };
    $("chartCap").textContent = caption(last);
    box.onpointermove = box.onpointerdown = (event) => {
      const share = (event.clientX - box.getBoundingClientRect().left - pad.left) / (w - pad.left - pad.right);
      const m = Math.round(Math.min(1, Math.max(0, share)) * last);
      $("cursor").setAttribute("d", `M${x(m)} ${y(balance(m)) - 8}V${y(0)}`);
      $("chartCap").textContent = caption(m);
    };
    box.onpointerleave = () => {
      $("cursor").removeAttribute("d");
      $("chartCap").textContent = caption(last);
    };

    const rows = new Set([last]);
    for (let m = 12; m < last; m += 12) rows.add(m);
    if (p.reached > 0 && p.reached <= DATED_MONTHS) rows.add(p.reached);
    $("ledger").innerHTML = [...rows]
      .sort((a, b) => a - b)
      .map((m) => {
        const total = balance(m);
        const progress = p.target > 0 ? Math.floor(Math.min(100, (total / p.target) * 100 + 1e-6)) : 0;
        return `<tr class="${m === p.reached ? "is-goal" : ""}"><td>${shortMonth(m)}</td><td>${money(saved(m))}</td><td>${money(Math.max(0, total - saved(m)))}</td><td>${money(total)}</td><td>${progress}%</td></tr>`;
      })
      .join("");
  }

  let shown; // the plan on the page, which is also the one that gets copied
  let month;
  function validate() {
    const errors = [
      ["targetError", ["target"], !(state.target > 0)],
      ["startError", ["start"], state.start === null],
      ["dateError", ["targetMonth", "targetYear"], monthsUntil(state.targetDate) < 1],
      ["rateError", ["customRate"], state.annualRate === null],
    ];
    for (const [message, ids, invalid] of errors) {
      $(message).hidden = !invalid;
      for (const id of ids) $(id).setAttribute("aria-invalid", String(invalid));
    }
    const error = errors.find(([, , invalid]) => invalid);
    $("guidance").hidden = !error;
    $("guidance").textContent = error ? $(error[0]).textContent : "";
    $("copyBtn").disabled = Boolean(error);
    $("timeline").hidden = Boolean(error);
    return !error;
  }

  function render() {
    clearCopy();
    month = monthValue(0);
    if (!validate()) {
      shown = null;
      $("sentence").textContent = "Check your goal to see a savings plan.";
      $("detail").textContent = "";
      $("matchBtn").hidden = $("notice").hidden = true;
      if (state.target === null || state.start === null || state.annualRate === null) return;
    } else {
      shown = plan();
      drawJar(shown);
      renderWords(shown);
      renderTime(shown);
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* the plan still works without being remembered */
    }
  }

  /* ------------------------------ form ------------------------------ */

  for (let i = 0; i < 12; i++) $("targetMonth").add(new Option(new Date(2000, i, 1).toLocaleDateString("en-US", { month: "long" }), String(i + 1).padStart(2, "0")));
  for (let i = 0; i <= 50; i++) $("targetYear").add(new Option(String(new Date().getFullYear() + i)));

  function showAmounts() {
    for (const id of ["target", "start"]) {
      if (state[id] !== null) $(id).value = id === "target" && !state[id] ? "" : group(state[id]);
    }
  }

  function fillForm() {
    const [year, month] = state.targetDate.split("-");
    if (![...$("targetYear").options].some((o) => o.value === year)) $("targetYear").add(new Option(year));
    $("goalName").value = state.goalName;
    showAmounts();
    $("targetMonth").value = month;
    $("targetYear").value = year;
    $("currency").value = state.currency;
    const preset = document.querySelector(`#rates input[value="${state.annualRate}"]`);
    (preset ?? document.querySelector('#rates input[value="custom"]')).checked = true;
    $("customRow").hidden = Boolean(preset);
    $("customRate").value = preset ? "" : state.annualRate;
  }

  $("goalForm").addEventListener("input", (event) => {
    const { target: field } = event;
    if (field.name === "rate") {
      const custom = field.value === "custom";
      $("customRow").hidden = !custom;
      if (custom) $("customRate").value = state.annualRate;
      else state.annualRate = Number(field.value);
    }
    if (field.id === "customRate") {
      state.annualRate = field.validity.valid ? field.valueAsNumber : null;
    }
    if (field.id === "goalName") state.goalName = field.value;
    if (field.id === "target") state.target = parse(field.value);
    if (field.id === "start") state.start = parse(field.value);
    if (field.id === "currency") {
      state.currency = field.value;
      showAmounts();
    }
    if (field.id === "targetMonth" || field.id === "targetYear") state.targetDate = `${$("targetYear").value}-${$("targetMonth").value}`;
    // A new goal gets a new answer. A new rate keeps the amount, so the date moves.
    if (["target", "start", "targetMonth", "targetYear"].includes(field.id)) state.monthly = null;
    render();
  });
  for (const id of ["target", "start"]) $(id).addEventListener("blur", showAmounts);
  $("goalForm").addEventListener("submit", (event) => event.preventDefault());
  $("goalForm").addEventListener("reset", (event) => {
    event.preventDefault();
    state = defaults();
    $("dragHint").hidden = false;
    fillForm();
    render();
  });
  $("matchBtn").addEventListener("click", () => {
    state.monthly = null;
    render();
    $("level").focus();
  });

  let resetCopy;
  function clearCopy() {
    clearTimeout(resetCopy);
    $("copyText").hidden = true;
    $("copyText").value = "";
    $("copyBtn").textContent = "Copy plan";
  }

  $("copyBtn").addEventListener("click", async () => {
    freshen();
    const p = shown;
    if (!p) return;
    clearCopy();
    const text = [
      `Savings plan: ${name()}`,
      `Target: ${amount(p.target)} by ${longMonth(p.n)}`,
      `Starting balance: ${amount(p.start)}`,
      `Expected return: ${state.annualRate}% / year`,
      `Monthly deposit: ${money(p.monthly)}`,
      p.reached === Infinity ? "Does not reach the target" : `Reaches the target ${when(p.reached)}`,
      `Estimated interest: ${money(p.interest)} by ${longMonth(p.n)}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      if (shown !== p) return;
      $("copyText").hidden = true;
      $("copyBtn").textContent = "Plan copied";
    } catch {
      if (shown !== p) return;
      $("copyBtn").textContent = "Copy the text below";
      $("copyText").value = text;
      $("copyText").hidden = false;
      $("copyText").select();
    }
    resetCopy = setTimeout(() => ($("copyBtn").textContent = "Copy plan"), 2400);
  });

  fillForm();
  render();
  function resize() {
    if (!shown) return;
    drawJar(shown);
    renderTime(shown);
  }
  new ResizeObserver(resize).observe($("stage"));
  document.fonts.ready.then(resize);
  // A page left open into a new month has one month less to save in.
  function freshen() {
    if (month !== monthValue(0)) render();
  }
  document.addEventListener("visibilitychange", freshen);
  setInterval(freshen, 1000);
})();

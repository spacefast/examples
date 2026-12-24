/* Plateful: a food diary on a plate.
   Each entry is a slice as wide as its share of the calorie goal.
   Everything is saved in localStorage. */

(() => {
  "use strict";

  const STORE_KEY = "plateful.v1";
  const MEALS = ["Breakfast", "Lunch", "Dinner", "Snacks"];
  const CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- date helpers -------------------------------------------------------
  const dayKey = (d) => {
    const z = new Date(d);
    z.setHours(0, 0, 0, 0);
    return z.getFullYear() + "-" + String(z.getMonth() + 1).padStart(2, "0") + "-" + String(z.getDate()).padStart(2, "0");
  };
  const todayKey = () => dayKey(new Date());
  const addDays = (key, n) => {
    const [y, m, d] = key.split("-").map(Number);
    const z = new Date(y, m - 1, d + n);
    return dayKey(z);
  };
  const fmtLabel = (key) => {
    if (key === todayKey()) return "Today";
    if (key === addDays(todayKey(), -1)) return "Yesterday";
    if (key === addDays(todayKey(), 1)) return "Tomorrow";
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  };

  // ---- seed (Maya Okafor, high-protein) -----------------------------------
  const FAVORITES_SEED = [
    { name: "Greek yogurt + berries", calories: 210, protein: 22, carbs: 20, fat: 4 },
    { name: "Grilled chicken & rice bowl", calories: 540, protein: 48, carbs: 55, fat: 12 },
    { name: "Two-egg veggie scramble", calories: 280, protein: 20, carbs: 6, fat: 19 },
    { name: "Protein shake (whey + milk)", calories: 230, protein: 35, carbs: 9, fat: 4 },
    { name: "Salmon, quinoa & greens", calories: 480, protein: 38, carbs: 34, fat: 21 },
    { name: "Cottage cheese & almonds", calories: 240, protein: 26, carbs: 9, fat: 12 },
  ];

  const newId = () => Math.random().toString(36).slice(2, 9);

  function seedState() {
    const t = todayKey();
    const mk = (name, meal, cal, p, c, f) => ({ id: newId(), name, meal, calories: cal, protein: p, carbs: c, fat: f });
    const days = {};

    // Today: a partly-logged day so the plate has food on it
    days[t] = {
      entries: [
        mk("Greek yogurt + berries", "Breakfast", 210, 22, 20, 4),
        mk("Black coffee", "Breakfast", 5, 0, 1, 0),
        mk("Grilled chicken & rice bowl", "Lunch", 540, 48, 55, 12),
        mk("Cottage cheese & almonds", "Snacks", 240, 26, 9, 12),
      ],
    };
    // Yesterday: a full, on-target day
    days[addDays(t, -1)] = {
      entries: [
        mk("Two-egg veggie scramble", "Breakfast", 280, 20, 6, 19),
        mk("Protein shake (whey + milk)", "Breakfast", 230, 35, 9, 4),
        mk("Turkey & avocado wrap", "Lunch", 520, 36, 44, 22),
        mk("Apple", "Snacks", 95, 0, 25, 0),
        mk("Salmon, quinoa & greens", "Dinner", 480, 38, 34, 21),
        mk("Dark chocolate square", "Snacks", 60, 1, 6, 4),
      ],
    };
    // Fill the previous 5 days with believable totals
    const past = [
      [1980, 152], [2120, 168], [1740, 121], [2050, 160], [1890, 140],
    ];
    past.forEach((tot, i) => {
      const key = addDays(t, -(i + 2));
      days[key] = {
        entries: [
          mk("Logged meals", "Breakfast", Math.round(tot[0] * 0.3), Math.round(tot[1] * 0.32), Math.round(tot[0] * 0.3 / 8), Math.round(tot[0] * 0.3 / 22)),
          mk("Logged meals", "Lunch", Math.round(tot[0] * 0.35), Math.round(tot[1] * 0.34), Math.round(tot[0] * 0.35 / 8), Math.round(tot[0] * 0.35 / 22)),
          mk("Logged meals", "Dinner", Math.round(tot[0] * 0.35), Math.round(tot[1] * 0.34), Math.round(tot[0] * 0.35 / 8), Math.round(tot[0] * 0.35 / 22)),
        ],
      };
    });

    return {
      owner: "Maya",
      style: "High-protein",
      goals: { calGoal: 2000, proGoal: 160, carbGoal: 180, fatGoal: 60 },
      favorites: FAVORITES_SEED.map((f) => ({ ...f, id: newId() })),
      days,
    };
  }

  // ---- persistence --------------------------------------------------------
  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      const saved = raw && JSON.parse(raw);
      if (saved && saved.days && saved.goals && Array.isArray(saved.favorites)) return saved;
    } catch (e) { /* unreadable: start again from the sample */ }
    const s = seedState();
    try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) { /* quota */ }
    return s;
  }
  function save(s) {
    state = s || state;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* quota */ }
  }

  let state = load();
  let today = todayKey(); // the day it was when `current` was set
  let current = today;

  const entriesOf = (key) => state.days[key]?.entries || [];
  const dayOf = (key) => (state.days[key] = state.days[key] || { entries: [] });
  const round = (n) => Math.round(n);

  function totalsFor(key) {
    const d = state.days[key];
    const t = { calories: 0, protein: 0, carbs: 0, fat: 0 };
    if (!d) return t;
    for (const e of d.entries) {
      t.calories += e.calories || 0;
      t.protein += e.protein || 0;
      t.carbs += e.carbs || 0;
      t.fat += e.fat || 0;
    }
    return t;
  }

  // ---- DOM refs -----------------------------------------------------------
  const $ = (id) => document.getElementById(id);
  const dateLabel = $("dateLabel");
  const datePicker = $("datePicker");
  const mealsEl = $("meals");
  const favListEl = $("favList");
  const toastEl = $("toast");

  // ---- toast --------------------------------------------------------------
  let toastTimer;
  function toast(text, undo) {
    toastEl.textContent = text;
    if (undo) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Undo";
      btn.addEventListener("click", () => { undo(); toastEl.classList.remove("show"); });
      toastEl.append(btn);
    }
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), undo ? 7000 : 2600);
  }

  // ---- plate --------------------------------------------------------------
  const TAU = Math.PI * 2;
  const point = (r, a, c = 200) => `${(c + r * Math.sin(a)).toFixed(2)} ${(c - r * Math.cos(a)).toFixed(2)}`;
  const arc = (r, a, b, c) => `${point(r, a, c)}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${point(r, b, c)}`;
  const wedge = (r, a, b, c = 200) => `M${c} ${c}L${arc(r, a, Math.min(b, a + TAU - 0.0005), c)}Z`;

  let drawn = new Map(); // entry id -> [from, to] angles on screen now
  let frame;

  function renderPlate() {
    const goal = state.goals.calGoal;
    const total = totalsFor(current).calories;
    const full = Math.max(goal, total, 1); // over the goal, the slices share the whole plate
    const entries = MEALS.flatMap((m) => entriesOf(current).filter((e) => e.meal === m && e.calories > 0));

    let at = 0;
    const target = new Map(entries.map((e) => {
      const from = at;
      at += (e.calories / full) * TAU;
      return [e.id, [from, at]];
    }));
    const before = new Map(entries.map((e) => [e.id, drawn.get(e.id) || [target.get(e.id)[0], target.get(e.id)[0]]]));

    const group = $("slices");
    group.innerHTML = entries.map((e) =>
      `<g class="slice" data-id="${escapeHtml(e.id)}" data-meal="${e.meal}" style="--mine:var(--${e.meal})"><path fill="url(#p-${e.meal})"/><text>${round(e.calories)}</text></g>`).join("");

    const place = (k) => {
      entries.forEach((e, i) => {
        const [a0, b0] = before.get(e.id), [a1, b1] = target.get(e.id);
        const a = a0 + (a1 - a0) * k, b = b0 + (b1 - b0) * k, mid = (a + b) / 2;
        drawn.set(e.id, [a, b]);
        const g = group.children[i];
        g.firstChild.setAttribute("d", wedge(144, a, b));
        g.classList.toggle("whole", b - a > 6.28);
        const [x, y] = point(b - a > 6 ? 0 : 96, mid).split(" ");
        g.lastChild.setAttribute("x", x);
        g.lastChild.setAttribute("y", y);
        g.lastChild.style.display = b - a > 0.42 ? "" : "none";
        g.style.setProperty("--dx", `${(12 * Math.sin(mid)).toFixed(1)}px`);
        g.style.setProperty("--dy", `${(-12 * Math.cos(mid)).toFixed(1)}px`);
      });
    };
    cancelAnimationFrame(frame);
    drawn = new Map(before);
    if (CALM) place(1);
    else {
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, Math.max(0, (now - start) / 420));
        place(1 - (1 - t) ** 3);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      place(0);
      frame = requestAnimationFrame(step);
    }

    const over = round(total) - goal;
    $("overArc").setAttribute("d", over > 0 && goal > 0 ? `M${arc(169, 0, Math.min(over / goal, 0.999) * TAU)}` : "");
    $("plateEmpty").style.display = entries.length ? "none" : "";
    $("plate").setAttribute("aria-label", !entries.length ? "No meals logged for this day"
      : `Daily calorie plate: ${round(total).toLocaleString()} of ${goal.toLocaleString()} calories logged`);
  }

  // Pointing at a slice marks its row, and the other way round.
  function link(root, selector) {
    const mark = (e) => {
      const id = e.type === "pointerover" ? e.target.closest(selector)?.dataset.id : null;
      document.querySelectorAll(".slice, .entry").forEach((el) => {
        el.classList.toggle(el.matches(".slice") ? "lift" : "hot", el.dataset.id === id);
      });
    };
    root.addEventListener("pointerover", mark);
    root.addEventListener("pointerleave", mark);
  }
  link($("slices"), ".slice");
  link(mealsEl, ".entry");
  $("slices").addEventListener("click", (e) => {
    const id = e.target.closest(".slice")?.dataset.id;
    mealsEl.querySelector(`.entry[data-id="${CSS.escape(id)}"]`)?.scrollIntoView({ block: "center", behavior: CALM ? "auto" : "smooth" });
  });

  // ---- numbers ------------------------------------------------------------
  function renderNumbers() {
    const t = totalsFor(current);
    const g = state.goals;
    const eaten = round(t.calories);
    const remaining = g.calGoal - eaten;
    $("calEaten").textContent = eaten.toLocaleString();
    $("calGoalLegend").textContent = g.calGoal.toLocaleString();
    $("calRemaining").textContent = Math.abs(remaining).toLocaleString();
    $("calRemLabel").textContent = remaining >= 0 ? "cal remaining" : "cal over goal";
    $("calRemaining").parentElement.classList.toggle("over", remaining < 0);

    setMacro("protein", t.protein, g.proGoal);
    setMacro("carbs", t.carbs, g.carbGoal);
    setMacro("fat", t.fat, g.fatGoal);
    $("macroNote").textContent = `${state.style}, ${g.proGoal} g protein target`;
  }

  function setMacro(key, val, goal) {
    $(key + "Val").innerHTML = `<b>${round(val)}</b> / ${goal} g`;
    const pct = goal > 0 ? (val / goal) * 100 : 0;
    $(key + "Bar").style.width = Math.min(pct, 100) + "%";
    $(key + "Bar").classList.toggle("over", pct > 105);
  }

  // ---- diary --------------------------------------------------------------
  const PLUS = '<svg class="plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

  function renderDiary() {
    mealsEl.innerHTML = MEALS.map((meal) => {
      const entries = entriesOf(current).filter((e) => e.meal === meal);
      const cals = round(entries.reduce((sum, e) => sum + (e.calories || 0), 0));
      return `<section class="meal" style="--mine:var(--${meal})">
        <div class="meal__head">
          <h3>${meal}</h3>
          <span class="meal__cals">${cals.toLocaleString()} cal</span>
          <button class="round" type="button" aria-label="Add to ${meal}" data-meal="${meal}">${PLUS}</button>
        </div>
        ${entries.length ? `<ul>${entries.map(entryRow).join("")}</ul>` : '<p class="meal__empty">Nothing logged</p>'}
      </section>`;
    }).join("");
  }

  const entryRow = (e) => `<li class="entry" data-id="${escapeHtml(e.id)}">
      <div><b>${escapeHtml(e.name)}</b><small>${grams(e)}</small></div>
      <span>${round(e.calories).toLocaleString()}</span>
      <button class="round" type="button" data-remove="${escapeHtml(e.id)}" aria-label="Remove ${escapeHtml(e.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </li>`;

  const grams = (f) => `${round(f.protein || 0)} g protein, ${round(f.carbs || 0)} g carbs, ${round(f.fat || 0)} g fat`;

  mealsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (btn?.dataset.meal) openAdd(btn.dataset.meal);
    if (btn?.dataset.remove) removeEntry(btn.dataset.remove);
  });

  function removeEntry(id) {
    const entries = dayOf(current).entries;
    const day = current;
    const index = entries.findIndex((e) => e.id === id);
    if (index === -1) return;
    const [removed] = entries.splice(index, 1);
    save();
    renderAll();
    mealsEl.querySelector(`[data-meal="${removed.meal}"]`).focus({ preventScroll: true });
    toast(`Removed ${removed.name}`, () => {
      dayOf(day).entries.splice(index, 0, removed);
      save();
      renderAll();
    });
  }

  // ---- favorites ----------------------------------------------------------
  function renderFavorites() {
    favListEl.innerHTML = state.favorites.map((f, i) => `<li>
      <button class="fav" type="button" data-i="${i}">
        <span><b>${escapeHtml(f.name)}</b> ${f.calories} cal, ${f.protein} g protein<span class="sr-only">. Quick add to ${guessMeal()}</span></span>${PLUS}
      </button></li>`).join("");
    $("favOptions").innerHTML = state.favorites.map((f) => `<option value="${escapeHtml(f.name)}"></option>`).join("");
  }
  favListEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".fav");
    if (btn) quickAdd(state.favorites[btn.dataset.i]);
  });

  // pick a meal based on time of day for one-tap quick add
  function guessMeal() {
    const h = new Date().getHours();
    if (h < 11) return "Breakfast";
    if (h < 15) return "Lunch";
    if (h < 21) return "Dinner";
    return "Snacks";
  }

  function logFood(entry) {
    const day = current;
    dayOf(day).entries.push(entry);
    save();
    renderAll();
    toast(`Added ${entry.name} to ${entry.meal}`, () => {
      state.days[day].entries = state.days[day].entries.filter((e) => e.id !== entry.id);
      save();
      renderAll();
    });
  }

  const quickAdd = (f) => logFood({
    id: newId(), name: f.name, meal: guessMeal(),
    calories: f.calories, protein: f.protein, carbs: f.carbs, fat: f.fat,
  });

  // ---- week ---------------------------------------------------------------
  function renderWeek() {
    const goal = state.goals.calGoal || 1;
    let sumCal = 0, sumPro = 0, logged = 0;
    $("weekChart").innerHTML = Array.from({ length: 7 }, (_, i) => addDays(todayKey(), i - 6)).map((key) => {
      const t = totalsFor(key);
      const cal = round(t.calories);
      if (cal > 0) { sumCal += cal; sumPro += t.protein; logged++; }
      const food = cal > 0 ? `<path d="${wedge(22, 0, Math.min(cal / goal, 1) * TAU, 32)}" fill="${cal > goal * 1.1 ? "#cc3324" : cal >= goal * 0.9 ? "#2d7a35" : "#f1b52e"}"/>` : "";
      const [y, m, d] = key.split("-").map(Number);
      const day = new Date(y, m - 1, d);
      return `<li><button type="button" data-day="${key}"${key === current ? ' aria-current="date"' : ""} aria-label="${day.toLocaleDateString(undefined, { weekday: "short" })} ${cal.toLocaleString()} cal, ${day.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}">
        <b>${day.toLocaleDateString(undefined, { weekday: "short" })}</b>
        <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29.500" fill="#fff" stroke="#255f8a" stroke-width="2.500"/>${food}</svg>
        <span>${cal ? cal.toLocaleString() : "0"}</span></button></li>`;
    }).join("");
    $("weekStats").innerHTML = `
      <div><dt>Avg calories</dt><dd>${(logged ? round(sumCal / logged) : 0).toLocaleString()}</dd></div>
      <div><dt>Avg protein</dt><dd>${logged ? round(sumPro / logged) : 0} g</dd></div>
      <div><dt>Days logged</dt><dd>${logged}/7</dd></div>`;
  }
  $("weekChart").addEventListener("click", (e) => {
    const key = e.target.closest("button")?.dataset.day;
    if (!key) return;
    setDate(key);
    $("weekChart").querySelector(`[data-day="${key}"]`)?.focus({ preventScroll: true });
  });

  // ---- render-all + date --------------------------------------------------
  function renderAll() {
    renderPlate();
    renderNumbers();
    renderDiary();
    renderFavorites();
    renderWeek();
  }

  function showOwner() {
    $("ownerLine").textContent = `${state.owner}'s food diary`;
    document.title = `Plateful: ${state.owner}'s food diary`;
    if (state.owner !== "Maya") $("ownerFoot").textContent = `Diary for ${state.owner}.`;
  }

  function setDate(key) {
    today = todayKey();
    current = key;
    dateLabel.textContent = fmtLabel(key);
    datePicker.value = key;
    renderAll();
  }

  // A page left open on today moves on with the date. Any other day stays put.
  function followToday() {
    if (todayKey() !== today) setDate(current === today ? todayKey() : current);
  }
  (function waitForMidnight() {
    const now = new Date();
    setTimeout(() => { followToday(); waitForMidnight(); }, new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now);
  })();
  // Timers stop while a computer sleeps, so look again on the way back and before every click.
  addEventListener("focus", followToday);
  document.addEventListener("visibilitychange", followToday);
  addEventListener("click", followToday, true);

  // ---- add-food dialog ----------------------------------------------------
  const addSheet = $("addSheet");
  const addForm = $("addForm");
  const servRange = $("fServ");
  const servOut = $("servOut");

  function openAdd(presetMeal) {
    addForm.reset();
    servOut.textContent = "1×";
    if (presetMeal) {
      const r = addForm.querySelector(`input[name="meal"][value="${presetMeal}"]`);
      if (r) r.checked = true;
    } else {
      const r = addForm.querySelector(`input[name="meal"][value="${guessMeal()}"]`);
      if (r) r.checked = true;
    }
    addSheet.showModal();
    $("fName").focus();
  }

  servRange.addEventListener("input", () => { servOut.textContent = servRange.value + "×"; });

  // autofill macros when a known favorite name is typed/selected
  $("fName").addEventListener("input", (e) => {
    const match = state.favorites.find((f) => f.name.toLowerCase() === e.target.value.trim().toLowerCase());
    if (match) {
      $("fCal").value = match.calories;
      $("fPro").value = match.protein;
      $("fCarb").value = match.carbs;
      $("fFat").value = match.fat;
    }
  });

  addForm.addEventListener("submit", () => {
    const fd = new FormData(addForm);
    const mult = parseFloat(fd.get("servings")) || 1;
    const num = (k) => Math.max(0, parseFloat(fd.get(k)) || 0);
    const tenth = (n) => round(n * 10) / 10;
    const portion = (servings) => ({
      calories: round(num("calories") * servings),
      protein: tenth(num("protein") * servings),
      carbs: tenth(num("carbs") * servings),
      fat: tenth(num("fat") * servings),
    });
    const name = String(fd.get("name")).trim() || "Food";
    const meal = fd.get("meal");
    if (fd.get("saveFav") && !state.favorites.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
      state.favorites.unshift({ id: newId(), name, ...portion(1) });
    }
    logFood({ id: newId(), name, meal, ...portion(mult) }); // method="dialog" closes the form
  });

  $("openAdd").addEventListener("click", () => openAdd());

  // ---- goals dialog -------------------------------------------------------
  const goalsSheet = $("goalsSheet");
  const goalsForm = $("goalsForm");

  function openGoals() {
    goalsForm.owner.value = state.owner;
    // diaries saved by an older version can hold a plan that is no longer listed
    if (![...goalsForm.plan.options].some((o) => o.value === state.style)) goalsForm.plan.add(new Option(state.style));
    goalsForm.plan.value = state.style;
    goalsForm.calGoal.value = state.goals.calGoal;
    goalsForm.proGoal.value = state.goals.proGoal;
    goalsForm.carbGoal.value = state.goals.carbGoal;
    goalsForm.fatGoal.value = state.goals.fatGoal;
    updateMacroCheck();
    goalsSheet.showModal();
  }

  function updateMacroCheck() {
    const cal = +goalsForm.calGoal.value || 0;
    const p = +goalsForm.proGoal.value || 0;
    const c = +goalsForm.carbGoal.value || 0;
    const f = +goalsForm.fatGoal.value || 0;
    const fromMacros = p * 4 + c * 4 + f * 9;
    const el = $("macroCheck");
    if (!cal || !fromMacros) { el.textContent = ""; el.className = "macrocheck"; return; }
    const diff = fromMacros - cal;
    const pctP = Math.round((p * 4 / fromMacros) * 100);
    const pctC = Math.round((c * 4 / fromMacros) * 100);
    const pctF = 100 - pctP - pctC;
    const split = `${pctP}% protein, ${pctC}% carbs, ${pctF}% fat.`;
    if (Math.abs(diff) <= cal * 0.06) {
      el.textContent = `${split} Matches your calorie goal.`;
      el.className = "macrocheck ok";
    } else {
      el.textContent = `${split} Totals ${fromMacros.toLocaleString()} cal (${diff > 0 ? "+" : ""}${diff} from goal).`;
      el.className = "macrocheck warn";
    }
  }
  ["calGoal", "proGoal", "carbGoal", "fatGoal"].forEach((n) =>
    goalsForm[n].addEventListener("input", updateMacroCheck));

  goalsForm.addEventListener("submit", () => {
    state.owner = goalsForm.owner.value.trim() || "Maya";
    state.style = goalsForm.plan.value;
    state.goals = {
      calGoal: Math.max(0, +goalsForm.calGoal.value || 0),
      proGoal: Math.max(0, +goalsForm.proGoal.value || 0),
      carbGoal: Math.max(0, +goalsForm.carbGoal.value || 0),
      fatGoal: Math.max(0, +goalsForm.fatGoal.value || 0),
    };
    showOwner();
    save();
    renderAll();
    toast("Goals saved");
  });

  $("resetDay").addEventListener("click", () => {
    if (!confirm(`Clear all foods logged for ${fmtLabel(current)}?`)) return;
    const day = current;
    const before = state.days[day];
    state.days[day] = { entries: [] };
    save();
    renderAll();
    goalsSheet.close();
    toast(`Cleared ${fmtLabel(day)}`, before && (() => { state.days[day] = before; save(); renderAll(); }));
  });

  $("openGoals").addEventListener("click", openGoals);

  document.querySelectorAll("[data-close]").forEach((btn) =>
    btn.addEventListener("click", () => btn.closest("dialog").close()));

  // ---- date nav -----------------------------------------------------------
  $("prevDay").addEventListener("click", () => setDate(addDays(current, -1)));
  $("nextDay").addEventListener("click", () => setDate(addDays(current, 1)));
  dateLabel.addEventListener("click", () => {
    if (datePicker.showPicker) { try { datePicker.showPicker(); return; } catch (e) {} }
    datePicker.focus();
  });
  datePicker.addEventListener("change", () => { if (datePicker.value) setDate(datePicker.value); });

  // keyboard: left/right arrows switch days when not typing
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, select") || addSheet.open || goalsSheet.open) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") followToday();
    if (e.key === "ArrowLeft") setDate(addDays(current, -1));
    if (e.key === "ArrowRight") setDate(addDays(current, 1));
  });

  // ---- util ---------------------------------------------------------------
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // ---- boot ---------------------------------------------------------------
  showOwner();
  setDate(todayKey());
})();
